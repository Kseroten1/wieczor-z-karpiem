// Telefon <-> laptop. Droga 1: WebRTC (PeerJS), bezpośrednio. Droga 2: dwa niezależne serwery MQTT,
// gdy router blokuje połączenia bezpośrednie. Na drodze 2 treść jest szyfrowana (AES-GCM) kluczem z kodu pokoju.
export const PRE='karp-swieta-';
const ABC='abcdefghjkmnpqrstuvwxyz23456789',RELAYS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
const RTC={debug:0,config:{iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'}]}};
const ONLY=new URLSearchParams(location.search).get('net'); // do testów: rtc | relay
export const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>ABC[b%31]).join('');
export const cleanCode=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8);
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
const E=new TextEncoder,D=new TextDecoder,cat=(...a)=>{const o=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let i=0;for(const x of a){o.set(x,i);i+=x.length}return o};
const sec={};
const secret=code=>sec[code]??=(async()=>{const k=await crypto.subtle.importKey('raw',E.encode(code),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode(PRE),iterations:60000},k,384));
 return{base:'kz/'+Array.from(b.slice(0,16),x=>x.toString(16).padStart(2,'0')).join(''),key:await crypto.subtle.importKey('raw',b.slice(16),'AES-GCM',false,['encrypt','decrypt'])}})();

// minimalny klient MQTT 3.1.1, QoS 0
function relay(url,code,topic,{onUp,onDown,onData}){
 let ws,up=false,dead=false,buf=new Uint8Array,ka,to,S,out=Promise.resolve(),inp=Promise.resolve();
 const st=s=>{const b=E.encode(s);return cat([b.length>>8,b.length&255],b)},pk=(t,b)=>{const l=[];let n=b.length;do{let x=n%128;n>>=7;if(n)x|=128;l.push(x)}while(n);return cat([t,...l],b)};
 const down=()=>{if(dead)return;dead=true;clearInterval(ka);clearTimeout(to);try{ws?.close()}catch{}onDown?.()};
 to=setTimeout(()=>{if(!up)down()},8000);
 secret(code).then(s=>{if(dead)return;S=s;try{ws=new WebSocket(url,'mqtt')}catch{return down()}ws.binaryType='arraybuffer';
  ws.onopen=()=>ws.send(pk(0x10,cat(st('MQTT'),[4,2,0,60],st('kz'+rid()))));ws.onclose=ws.onerror=down;
  ws.onmessage=e=>{buf=cat(buf,new Uint8Array(e.data));for(;;){if(buf.length<2)return;let n=0,m=1,i=1;for(;;){if(i>=buf.length)return;const x=buf[i++];n+=(x&127)*m;m*=128;if(!(x&128))break}if(n>65536)return down();if(buf.length<i+n)return;const t=buf[0]>>4,p=buf.slice(i,i+n);buf=buf.slice(i+n);
   if(t===2){if(p[1])return down();ws.send(pk(0x82,cat([0,1],st(S.base+topic),[0])));ka=setInterval(()=>{try{ws.send(new Uint8Array([0xC0,0]))}catch{}},25000)}
   else if(t===9){up=true;clearTimeout(to);onUp?.()}
   else if(t===3){const q=p.slice(2+(p[0]<<8|p[1]));inp=inp.then(async()=>{try{onData(JSON.parse(D.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:q.slice(0,12)},S.key,q.slice(12)))))}catch{}})}}}}).catch(down);
 return{send:(t,m)=>{if(!up||dead)return;out=out.then(async()=>{const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},S.key,E.encode(JSON.stringify(m))));if(ws.readyState===1)ws.send(pk(0x30,cat(st(S.base+t),iv,c)))}).catch(()=>{})},close(){dead=true;clearInterval(ka);clearTimeout(to);try{ws?.close()}catch{}}}}

// Publiczny serwer czasem gubi lub przestawia wiadomości, więc na drodze zapasowej numerujemy je,
// potwierdzamy i ponawiamy. Pingi idą bez tego. b = najstarsza niepotwierdzona (nowy odbiorca zaczyna od niej).
function sure(raw,deliver){
 let sid=rid(),n=0,rs=null,want=1,off=false,timer=0;const pend=new Map,hold=new Map;
 const base=()=>pend.size?pend.keys().next().value:n+1,put=(k,x)=>{x.t=Date.now();raw({s:sid,n:k,b:base(),d:x.m})};
 const again=()=>{timer=0;if(off)return;const now=Date.now();for(const[k,x]of pend)if(now-x.at>10000)pend.delete(k);for(const[k,x]of pend)if(now-x.t>=300*Math.min(4,x.r||1)){x.r=(x.r||1)*2;put(k,x)};arm()};
 const arm=()=>{if(!timer&&pend.size&&!off)timer=setTimeout(again,150)};
 return{send(m){if(m.m==='ping'||m.m==='pong'||m.m==='who')return raw(m);const x={m,at:Date.now()};pend.set(++n,x);if(pend.size>200)pend.delete(base());put(n,x);arm()},
  recv(x){if(!x||typeof x!=='object')return;if(x.m)return deliver(x);
   if(Number.isInteger(x.a)){if(x.s===sid)for(const k of pend.keys())if(k<=x.a)pend.delete(k);return}
   if(!Number.isInteger(x.n)||!Number.isInteger(x.b)||typeof x.s!=='string')return;
   if(x.s!==rs){rs=x.s;want=x.b;hold.clear()}
   if(x.n>=want&&hold.size<300)hold.set(x.n,x.d);
   const go=[];while(want<x.b||hold.has(want)){if(want<x.b&&!hold.size){want=x.b;break}if(hold.has(want)){go.push(hold.get(want));hold.delete(want)}want++}
   raw({s:x.s,a:want-1});for(const d of go)deliver(d)},
  stop(){off=true;clearTimeout(timer)}}}

export function hostNet({code,onMsg,onClose,onState}){
 let peer,tries=0;const up=new Set,mark=(k,v)=>{v?up.add(k):up.delete(k);onState(up.size?'ok':'retry')};
 const gate=(c,f=d=>onMsg(c,d))=>{let n=0,t0=0;return d=>{const now=Date.now();if(now-t0>1000){t0=now;n=0}if(++n>80||!d||typeof d!=='object')return;f(d)}};
 const open=()=>{if(typeof Peer==='undefined')return;const me=peer=new Peer(PRE+code,RTC);let gone=false;
  const again=()=>{if(gone)return;gone=true;mark('rtc',false);try{me.destroy()}catch{}setTimeout(open,Math.min(6000,700*++tries))};
  me.on('open',()=>{tries=0;mark('rtc',true)});
  me.on('connection',c=>{const g=gate(c);c.on('data',g);c.on('close',()=>onClose(c));c.on('error',()=>onClose(c))});
  me.on('disconnected',()=>{mark('rtc',false);setTimeout(()=>{if(!gone&&!me.destroyed&&me.disconnected)try{me.reconnect()}catch{}},1000)});
  me.on('close',again);
  // utrata samego serwera nie zrywa trwających połączeń, więc nie niszczymy ich bez potrzeby
  me.on('error',e=>{if(e.type==='unavailable-id'||me.destroyed)again();else if(['network','server-error','socket-error','socket-closed'].includes(e.type))setTimeout(()=>{if(!gone&&!me.destroyed&&me.disconnected)try{me.reconnect()}catch{}},2500)})};
 const via=(url,i)=>{const cs=new Map;let t=0;const go=()=>{const r=relay(url,code,'/h',{onUp:()=>{t=0;mark('r'+i,true)},onDown:()=>{mark('r'+i,false);setTimeout(go,Math.min(8000,800*++t))},onData:m=>{if(!m||typeof m.f!=='string'||!/^[a-f0-9]{16}$/.test(m.f))return;let c=cs.get(m.f);if(!c){if(cs.size>60)cs.clear();const l=sure(d=>cur.send('/p/'+m.f,d),d=>onMsg(c,d));c={open:true,relay:true,send:l.send,close(){l.stop()}};c.g=gate(null,l.recv);cs.set(m.f,c)}c.g(m.d)}});cur=r};let cur;go()};
 if(ONLY!=='relay')open();if(ONLY!=='rtc')RELAYS.forEach(via);
 return{send:(c,m)=>{try{if(c.open)c.send(m)}catch{}},stop(){try{peer?.destroy()}catch{}}}}

export function joinNet({code,hello,onMsg,onState}){
 let act=null,cand=[],gen=0,last=0,began=0,dead=false,tm=[],id=rid();
 const clean=()=>{tm.forEach(clearTimeout);tm=[];cand.forEach(x=>x.close());cand=[]};
 const retry=(ms=0)=>{if(dead)return;gen++;act?.close();act=null;clean();onState('retry');tm=[setTimeout(open,ms)]};
 // pierwsza droga, na której laptop odpowie, wygrywa
 const got=(t,g)=>d=>{if(dead||g!==gen)return;last=Date.now();if(!act){act=t;cand=cand.filter(x=>x!==t);clean();t.send(hello());onState('ok')}else if(act!==t)return;else if(d?.m==='who')t.send(hello()); // laptop został odświeżony
  if(d&&typeof d==='object'&&d.m!=='pong'&&d.m!=='who')onMsg(d)};
 // pytamy co chwilę, bo laptop mógł się jeszcze nie podłączyć do tej drogi
 const hi=(t,g)=>{if(g!==gen||act||dead)return;t.send({m:'ping'});setTimeout(hi,350,t,g)};
 const add=(t,g)=>{if(g===gen&&!act&&!dead)cand.push(t);else t.close()};
 const rtc=g=>{if(typeof Peer==='undefined')return;const p=new Peer(RTC);let c;const t={kind:'rtc',send:m=>{if(c?.open)c.send(m)},close(){try{p.destroy()}catch{}}};add(t,g);
  p.on('open',()=>{if(g!==gen)return;c=p.connect(PRE+code,{reliable:true,serialization:'json'});c.on('open',()=>hi(t,g));c.on('data',got(t,g));c.on('close',()=>{if(act===t)retry(300)})});p.on('error',()=>{})};
 const mq=(url,g,fail)=>{if(g!==gen||act||dead)return;id=rid();const me=id,r=relay(url,code,'/p/'+me,{onUp:()=>setTimeout(hi,ONLY==='relay'?0:Math.max(0,900-(Date.now()-began)),t,g),onDown:()=>{if(act===t)retry(300);else if(g===gen)fail?.()},onData:d=>{if(act===t)last=Date.now();l.recv(d)}}),l=sure(d=>r.send('/h',{f:me,d}),d=>h(d)),t={kind:'relay',send:l.send,close:()=>{l.stop();r.close()}},h=got(t,g);add(t,g)};
 const open=()=>{if(dead)return;const g=++gen;began=Date.now();
  if(ONLY!=='relay')rtc(g);if(ONLY!=='rtc'){const d=ONLY==='relay'?0:450;// EMQX ogranicza ruch, więc wchodzi dopiero, gdy HiveMQ nie odpowiada
   let two=false;const second=()=>{if(!two){two=true;mq(RELAYS[1],g)}};tm.push(setTimeout(()=>mq(RELAYS[0],g,second),d),setTimeout(second,d+800))}
  tm.push(setTimeout(()=>{if(g===gen&&!act)onState('none')},6000),setTimeout(()=>{if(g===gen&&!act)retry()},11000))};
 const probe=(ms)=>{const a=act,l=last;if(!a)return;a.send({m:'ping'});setTimeout(()=>{if(act===a&&last===l)retry()},ms)};
 let tick=Date.now();setInterval(()=>{const n=Date.now(),slept=n-tick>3000;tick=n;if(!dead&&slept)act?probe(1200):retry()},500); // telefon spał
 setInterval(()=>{if(dead)return;if(act){act.send({m:'ping'});if(Date.now()-last>5500)retry()}else if(Date.now()-began>14000)retry()},1200);
 const back=()=>{if(dead||document.hidden)return;if(act)probe(1500);else if(Date.now()-began>2500)retry()};
 document.addEventListener('visibilitychange',back);addEventListener('online',back);addEventListener('pageshow',back);
 open();return{send:m=>act?.send(m),kind:()=>act?.kind,stop(){dead=true;clean();act?.close();act=null}}}
