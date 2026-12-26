import{joinNet,cleanCode}from'./net.js';
import{V as VER}from'./wersja.js';import{fresh,reloadAll}from'./aktualizacja.js';
const $=s=>document.querySelector(s),V=$('#v');
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const x in p)x==='class'?e.className=p[x]:x==='style'?e.style.cssText=p[x]:e[x]=p[x];e.append(...k.filter(x=>x!=null));return e};
const LS={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const tid=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>b.toString(16)).join('');
const pid=LS.get('pid')||Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');LS.set('pid',pid);
const EM=['🎅','🤶','🦌','⛄','🐟','🎄','🥟','🍊','🧦','🐱','🐶','🦊','🐻','🦉','🍪','🔔','🚜','👑'];
let net,view=null,name=LS.get('name')||'',emoji=LS.get('emoji')||EM[Math.floor(Math.random()*EM.length)],stopMic=()=>{};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let lock=null;async function wake(){if(lock&&!lock.released)return;try{lock=await navigator.wakeLock?.request('screen')}catch{}}
document.addEventListener('pointerdown',()=>{if(net)wake()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&net)wake()});

function start(){
 let code=cleanCode(location.hash.slice(1));
 const nm=el('input',{maxLength:14,placeholder:'Twoje imię',value:name,autocomplete:'off'}),cd=el('input',{maxLength:10,placeholder:'Kod z telewizora',value:code,autocapitalize:'none',autocomplete:'off'}),msg=el('p');
 const em=el('div',{class:'g em'});const paint=()=>em.replaceChildren(...EM.map(x=>el('button',{class:x===emoji?'sel':'',onclick(){emoji=x;paint()}},x)));paint();
 V.replaceChildren(el('h1',{},'Dołącz do gry'),nm,code?'':cd,em,el('button',{style:'background:#f7bf45;color:#222;font-size:22px',onclick(){name=nm.value.trim();code=cleanCode(cd.value);if(!name)return msg.textContent='Wpisz imię.';if(code.length!==8)return msg.textContent='Kod ma 8 znaków. Jest pod kodem QR na telewizorze.';LS.set('name',name);LS.set('emoji',emoji);wake();join(code)}},'Wchodzę'),msg);
 // znany pokój: wejdź od razu, np. po odświeżeniu strony
 if(code.length===8&&name&&LS.get('pokoj')===code)join(code)}
let joined='';function join(code){joined=code;try{history.replaceState(null,'','#'+code)}catch{}render({k:-1,t:'Łączę z telewizorem…'});
 net=joinNet({code,hello:()=>({m:'join',pid,tid,name,emoji}),onMsg,onState(s){const n=$('#net');n.hidden=s==='ok';n.textContent=s==='none'?'Nie widzę telewizora. Sprawdź kod i czy strona na laptopie jest otwarta. Próbuję dalej…':'Łączę ponownie…'}})}
function onMsg(d){
 if(d.m==='view')render(d.v);
 else if(d.m==='ver'){LS.set('pokoj',cleanCode(location.hash.slice(1))||joined);if(d.v!==VER)fresh().then(v=>v&&v===d.v&&reloadAll(v))}
 else if(d.m==='me'){$('#me').replaceChildren(d.emoji+' '+d.name,el('span',{},'⭐ '+d.stars));$('#me').style.borderColor=['#e5533d','#4b9be8'][d.team]||'#b9d2c0'}
 else if(d.m==='bar'){const b=$('#bar');b.hidden=!d.b.length;b.replaceChildren(...d.b.map(x=>el('button',{onclick(e){const t=e.currentTarget,o=x.l,ask=x.ask||(x.v==='skip'&&(view?.w||[]).some(w=>w.id!=='go'&&w.type!=='info'));if(ask&&!t.dataset.sure){t.dataset.sure=1;t.textContent=x.ask?'Na pewno?':'Pominąć?';setTimeout(()=>{delete t.dataset.sure;t.textContent=o},3000);return}net.send({m:'cmd',v:x.v})}},x.l)))}
 else if(d.m==='sr')onSr?.(d);
 else if(d.m==='boom')cheer()
 else if(d.m==='vib'){try{navigator.vibrate?.(d.v)}catch{}}
 else if(d.m==='no'){net.stop();LS.set('pokoj','');$('#net').hidden=true;$('#bar').hidden=true;V.replaceChildren(el('h1',{},d.t),el('button',{onclick(){location.reload()}},'Spróbuj ponownie'))}}
// q numeruje wysłane odpowiedzi: po zerwaniu połączenia ostatnią wysyłamy jeszcze raz, a laptop odrzuca powtórki
let seq=0,last=null;
function send(id,v,alts,keep){const m={m:'in',k:view.k,id,v,alts};if(keep){m.q=++seq;last=m}net?.send(m)}

// Jedno wspólne rozpoznawanie na całą stronę. iPhone potrafi nie obsłużyć kolejnych obiektów, a każdy telefon
// odrzuca start, dopóki poprzednia sesja się nie zamknie, więc czekamy na koniec i w razie czego ponawiamy.
let R=null,live=false,freed=null,busy=null,later=null,started=false;
function listen({onText,onDone}){
 let over=false,ending=false,run=0,tries=0,got=false,quiet,watch,err='';
 const finish=()=>{if(over)return;over=true;run++;clearTimeout(quiet);clearTimeout(watch);if(live)try{R.abort()}catch{}onDone(got?'':err)};
 const again=fresh=>{if(over)return;if(ending)return finish();run++;clearTimeout(watch);if(++tries>3){err=err||'start';return finish()}
  if(fresh){const o=R;R=null;live=false;try{o?.abort()}catch{}}else if(live)try{R.abort()}catch{}
  setTimeout(go,300)};
 const arm=ms=>{clearTimeout(quiet);quiet=setTimeout(stop,ms)};
 const stop=()=>{ending=true;try{R?.stop()}catch{}clearTimeout(quiet);quiet=setTimeout(finish,700)};
 function go(){if(over)return;if(ending)return finish();const n=++run,t0=Date.now();let begun=false;if(!R){R=new SR();R.lang='pl-PL';R.interimResults=true;R.maxAlternatives=5;R.continuous=false}const r=R;
  r.onstart=r.onaudiostart=()=>{begun=true;if(n!==run||over||ending)return;err='';if(!started){started=true;if(!got)arm(9000)}};
  r.onresult=e=>{if(n!==run||over)return;begun=true;const res=[...e.results];if(!res.length)return;const last=res[res.length-1],pre=res.slice(0,-1).reduce((a,x)=>{const c=x[0].transcript.trim();return c.toLowerCase().startsWith(a.toLowerCase())?c:a+' '+c},''),alts=[...last].map(a=>(a.transcript.trim().toLowerCase().startsWith(pre.toLowerCase())?a.transcript:pre+' '+a.transcript).trim()).filter(Boolean).slice(0,5);if(alts.length){got=true;onText(alts)}arm(last.isFinal&&last[0].confidence!==0?700:1500)};
  r.onerror=e=>{if(n!==run||over)return;err=e.error||'?';const blip=/^(service-not-allowed|audio-capture)$/.test(err)&&!tries&&!got;if(!blip&&/not-allowed|service|language|network|audio-capture/.test(err))return finish();if(blip||(err==='aborted'&&!got))setTimeout(()=>{if(n===run)again(tries>0)},250)};
  r.onend=()=>{if(R===r){live=false;freed?.()}if(n!==run||over)return;if(!got&&err!=='no-speech'&&Date.now()-t0<1500)again(tries>0);else finish()};
  clearTimeout(watch);watch=setTimeout(()=>{if(n===run&&!begun&&!got)again(true)},started?2500:30000); // za pierwszym razem telefon pyta o zgodę, nie przerywamy mu
  try{r.start();live=true}catch{live=true;again(tries>0)}}
 // poprzednia sesja jeszcze trwa: zamknij ją i poczekaj, najwyżej 0,6 s
 if(live){let once=false;const w=setTimeout(()=>next(true),600),next=x=>{if(once||over)return;once=true;clearTimeout(w);freed=null;if(x){R=null;live=false}go()};freed=()=>setTimeout(next,60,false);try{R.abort()}catch{}}else go();
 arm(started?9000:35000);return{stop,cancel(){over=true;run++;clearTimeout(quiet);clearTimeout(watch);if(live)try{R?.abort()}catch{}}}}

// Mikrofon przez laptop: telefon tylko nagrywa (16 kHz, 8 bitów) i wysyła, tekst wraca z laptopa. Patrz ear.js.
let onSr=null,sid=0,viaTV=!!navigator.mediaDevices?.getUserMedia,stream=null,rest=0;
const drop=()=>{stream?.getTracks().forEach(t=>t.stop());stream=null};
document.addEventListener('visibilitychange',()=>{if(document.hidden)drop()});
const ulaw=v=>{let x=Math.max(-32635,Math.min(32635,Math.round(v*32768))),s=0;if(x<0){s=128;x=-x}x+=132;let e=7;for(let m=0x4000;e>0&&!(x&m);m>>=1)e--;return~(s|e<<4|x>>e+3&15)&255};
function record({onText,onDone,onLevel}){
 const me=++sid;let over=false,ended=false,got=false,ac,src,sp,tm,quiet=0,redo=false;clearTimeout(rest);
 try{ac=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
 const close=()=>{try{sp&&(sp.onaudioprocess=null);src?.disconnect();sp?.disconnect();ac?.close()}catch{}ac=src=sp=null;stream?.getAudioTracks().forEach(t=>t.enabled=false);rest=setTimeout(drop,120000)};
 const finish=e=>{if(over)return;over=true;clearTimeout(tm);onSr=null;close();onDone(got?'':e||'')};
 const arm=(ms,f)=>{clearTimeout(tm);tm=setTimeout(f,ms)};
 const stop=()=>{if(over||ended)return;ended=true;close();net.send({m:'ae',s:me});arm(6000,()=>finish('laptop'))};
 onSr=d=>{if(over||d.s!==me)return;if(d.t?.length){got=true;onText(d.t);if(!ended)arm(6000,stop)}if(d.f||d.e)finish(d.e)};
 const open=async()=>{
  const t=stream?.getAudioTracks()[0];if(!t||t.readyState!=='live'||t.muted){drop();
   try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){return finish(/NotAllowed|Security/.test(e.name)?'not-allowed':'mic-'+e.name)}}
  if(over){close();return}stream.getAudioTracks()[0].enabled=true;if(ac.state!=='running')await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,500))]);if(over||ended)return;
  if(!redo)net.send({m:'mic',on:1,s:me});src=ac.createMediaStreamSource(stream);sp=ac.createScriptProcessor(4096,1,1);const k=ac.sampleRate/16000;let pos=0,acc=0,n=0;
  sp.onaudioprocess=e=>{if(over||ended)return;const x=e.inputBuffer.getChannelData(0);let o='',pk=0;for(let i=0;i<x.length;i++){const v=x[i],a=Math.abs(v);if(a>pk)pk=a;acc+=v;n++;if(++pos>=k){pos-=k;o+=String.fromCharCode(ulaw(acc/n));acc=n=0}}
   net.send({m:'au',s:me,d:btoa(o)});onLevel(pk);
   // telefon czasem oddaje samą ciszę: otwórz mikrofon od nowa
   quiet=pk===0?quiet+x.length/ac.sampleRate:0;if(quiet>1.2&&!redo){redo=true;quiet=0;src.disconnect();sp.onaudioprocess=null;sp.disconnect();drop();open()}};
  src.connect(sp);sp.connect(ac.destination);arm(got?6000:9000,stop)};
 open().catch(()=>finish('mic'));return{stop,cancel(){if(over)return;over=true;clearTimeout(tm);onSr=null;close()}}}

function mic(id,W){
 const heard=el('div',{class:'heard'}),inp=el('input',{placeholder:W.ph||(W.type==='num'?'albo wpisz liczbę':'albo napisz'),inputMode:W.type==='num'?'decimal':'text',maxLength:80,autocomplete:'off',enterKeyHint:'send'});
 const go=()=>{const x=inp.value.trim();if(x){send(id,x,[x],1);inp.value='';inp.blur()}};
 inp.onkeydown=e=>{if(e.key==='Enter')go()};
 const form=el('div',{class:'f'},inp,el('button',{onclick:go},'Wyślij'));
 if(!SR&&!viaTV)return[el('p',{},'Dotknij pola i użyj 🎤 na klawiaturze albo napisz.'),form];
 const b=el('button',{class:'mic'},'🎤 Dotknij i mów');let rec=null;
 const off=()=>{rec=null;busy=null;if(later)setTimeout(()=>{if(later&&!busy)render(later,1)},1500);stopMic=()=>{};b.classList.remove('on');b.style.boxShadow='';b.textContent='🎤 Dotknij i mów';net.send({m:'mic',on:0})};
 b.onclick=()=>{if(rec)return rec.stop();busy=id;let alts=[];heard.textContent='';b.classList.add('on');b.textContent='Słucham… dotknij, gdy skończysz';const tv=viaTV;if(!tv)net.send({m:'mic',on:1});
  rec=(tv?record:listen)({onLevel(p){b.style.boxShadow=`0 0 0 ${Math.min(16,Math.round(p*40))}px #f7bf4588`},onText(a){alts=a;heard.textContent=a[0]},onDone(err){off();
   if(tv&&!alts.length&&SR&&/^(laptop|network|service-not-allowed|language-not-supported)$/.test(err)){viaTV=false;return heard.textContent='Dotknij i powiedz jeszcze raz.'}
   if(alts.length){heard.textContent='„'+alts[0]+'”';send(id,alts[0],alts,1)}
   else if(/not-allowed|service|language/.test(err)){heard.textContent='Mikrofon jest zablokowany. Dotknij ikony obok adresu strony i zezwól na mikrofon albo użyj 🎤 na klawiaturze.'}
   else if(err==='network')heard.textContent='Rozpoznawanie mowy nie ma internetu. Napisz odpowiedź.';
   else heard.textContent='Nic nie słyszę, spróbuj jeszcze raz albo użyj 🎤 na klawiaturze.'+(err&&err!=='no-speech'?' (kod: '+err+')':'')}});
  if(rec)stopMic=()=>{rec?.cancel();off()}};
 return W.type==='num'?[form,b,heard]:[b,heard,form]}
function draw(W){const c=el('canvas',{width:600,height:600}),x=c.getContext('2d');x.lineWidth=7;x.lineCap=x.lineJoin='round';let buf=[],col='#1b1b1b',on=null,px,py,first;
 const pos=e=>{const r=c.getBoundingClientRect();return[Math.round((e.clientX-r.left)/r.width*1000)/1000,Math.round((e.clientY-r.top)/r.height*1000)/1000]};
 const flush=()=>{if(buf.length){send(W.id,{c:col,n:first?1:0,p:buf});first=false;buf=[]}};
 c.onpointerdown=e=>{if(on!=null)return;on=e.pointerId;try{c.setPointerCapture(on)}catch{}first=true;[px,py]=pos(e);buf=[px,py]};
 c.onpointermove=e=>{if(on!==e.pointerId)return;const[a,b]=pos(e);x.strokeStyle=col;x.beginPath();x.moveTo(px*600,py*600);x.lineTo(a*600,b*600);x.stroke();px=a;py=b;buf.push(a,b);if(buf.length>=100)flush()};
 c.onpointerup=c.onpointercancel=e=>{if(on!==e.pointerId)return;on=null;flush()};
 const t=setInterval(()=>{if(!c.isConnected)return clearInterval(t);flush()},70);
 return[c,el('div',{class:'f'},...['#1b1b1b','#d43a2a','#2f7fd6','#2f9a55'].map(k=>el('button',{style:'flex:1;background:'+k,ariaLabel:'kolor',onclick(){flush();first=true;col=k}})),el('button',{onclick(){x.clearRect(0,0,600,600);buf=[];send(W.id,{x:1})}},'Wyczyść'))]}
function widget(W){
 if(W.type==='info')return[el('p',{},W.text)];
 if(W.type==='card')return[el('div',{class:'card'},el('b',{},W.big),...(W.lines||[]).map(l=>el('div',{},l)))];
 if(W.type==='btns'){const g=el('div',{class:'g',style:`grid-template-columns:repeat(${W.cols||1},1fr)`});
  g.append(...W.items.map(i=>el('button',{disabled:!!i.dis,style:(i.c?`background:${i.c};color:#10231c;`:'')+(W.tall?'min-height:clamp(58px,10.5dvh,96px)':''),onclick(e){const b=e.currentTarget;if(W.sure&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Na pewno?';setTimeout(()=>{delete b.dataset.sure;b.textContent=i.l},3000);return}send(W.id,i.v,undefined,W.once!==false);if(W.once!==false){[...g.children].forEach(b=>b.disabled=true);e.currentTarget.classList.add('sel')}}},i.l)));return[W.fold?el('button',{onclick(e){e.currentTarget.replaceWith(g)}},W.fold):g]}
 if(W.type==='tap'){const b=el('button',{class:'tap',style:'background:'+(W.c||'#f7bf45')},W.l);b.onpointerdown=e=>{e.preventDefault();send(W.id,1)};return[b]}
 if(W.type==='say'||W.type==='num')return mic(W.id,W);
 if(W.type==='mictest'){const h=el('div',{class:'g'});h.append(el('button',{onclick(){h.replaceChildren(...mic(W.id,{type:'say',ph:'albo napisz cokolwiek'}));h.firstChild.click()}},'🎤 Sprawdź mikrofon'));return[h]}
 if(W.type==='draw')return draw(W);
 if(W.type==='secret'){const b=el('button',{class:'sec'}),hide=()=>b.replaceChildren('🤫 Przytrzymaj, żeby podejrzeć');hide();b.onpointerdown=e=>{e.preventDefault();b.replaceChildren(el('b',{},W.big),W.text||'')};b.onpointerup=b.onpointerleave=b.onpointercancel=hide;return[b]}
 return[]}
// konfetti u zwycięzcy: przezroczyste i zawsze sprzątane, żeby nic nie zostało na ekranie
function cheer(){if(typeof confetti==='undefined'||document.hidden)return;document.getElementById('conf')?.remove();const c=el('canvas',{id:'conf',style:'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9;background:none'}),off=()=>c.remove();document.body.append(c);setTimeout(off,6000);
 try{const b=confetti.create(c,{resize:true,useWorker:false});for(const t of[0,500])setTimeout(()=>{if(c.isConnected)b({particleCount:80,spread:75,startVelocity:48,origin:{y:.8},colors:['#f7bf45','#e5533d','#4b9be8','#7ed3a0','#fff4dd']})},t)}catch{off()}}
let shown='';
function render(v,force){
 // ten sam ekran po ponownym połączeniu: zostaw wpisany tekst i rysunek, dośle się tylko ostatnia odpowiedź
 const j=JSON.stringify(v);if(!force&&j===shown){if(last?.k===v.k)net.send(last);return}shown=j;last=null;
 if(busy&&view&&(v.w||[]).some(w=>w.id===busy&&(w.type==='mictest'||(/say|num/.test(w.type)&&v.t===view.t&&v.s===view.s)))){view=later=v;return} // nie przerywaj mówienia odświeżeniem tego samego ekranu
 later=null;busy=null;stopMic();stopMic=()=>{};const txt=view?.t===v.t&&V.querySelector('input')?.value;view=v;V.replaceChildren(...[v.t&&el('h1',{},v.t),v.s&&el('p',{},v.s),...(v.w||[]).flatMap(widget)].filter(Boolean));V.scrollTop=0;const ni=V.querySelector('input');if(txt&&ni)ni.value=txt}
document.addEventListener('contextmenu',e=>e.preventDefault());
start();
