// Ucho: telefon przysyła dźwięk, a mowę rozpoznaje przeglądarka laptopa. Na iPhonie z iOS 27 własne
// rozpoznawanie działa tylko raz na uruchomienie Safari (błąd WebKit 321436), samo nagrywanie działa zawsze.
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const ver=+(/Chrome\/(\d+)/.exec(navigator.userAgent)||[])[1]||0; // starsze przeglądarki nie przyjmują obcego dźwięku
const U=new Float32Array(256).map((_,i)=>{const x=~i&255,m=((x&15)<<3)+132<<(x>>4&7);return(x&128?132-m:m-132)/32768});
let ac=null;const S=new Map;
export const earOn=()=>{if(SR&&ver>=136)try{ac??=new AudioContext({sampleRate:16000});ac.resume()}catch{ac=null}};
// key = gracz, sid = numer nagrania, out(m) odsyła wynik na telefon
export function earStart(key,sid,out){earStop(key);if(!ac)return out({m:'sr',s:sid,e:'laptop'});ac.resume();
 const d=ac.createMediaStreamDestination();d.channelCount=1;d.channelCountMode='explicit';const R=new SR();R.lang='pl-PL';R.interimResults=true;R.maxAlternatives=5;R.continuous=false;
 const o={sid,d,R,at:0,n:0,over:false,alts:[],err:'',tm:[]};S.set(key,o);
 o.end=()=>{if(o.over)return;o.over=true;o.tm.forEach(clearTimeout);if(S.get(key)===o)S.delete(key);try{R.abort()}catch{}d.stream.getTracks().forEach(t=>t.stop());out({m:'sr',s:sid,f:1,t:o.alts,e:o.alts.length?'':o.err})};
 R.onresult=e=>{if(o.over)return;const r=[...e.results],l=r[r.length-1];if(!l)return;const pre=r.slice(0,-1).map(x=>x[0].transcript.trim()).join(' '),a=[...l].map(x=>(pre+' '+x.transcript).trim().replace(/[.,!?…]+$/,'').slice(0,120)).filter(Boolean);if(a.length){o.alts=a;out({m:'sr',s:sid,t:a})}};
 R.onerror=e=>{o.err=e.error||'?'};R.onend=()=>o.end();
 try{R.start(d.stream.getAudioTracks()[0])}catch{o.err='laptop';o.end();return}
 o.tm.push(setTimeout(o.end,20000))}
export function earData(key,sid,b64){const o=S.get(key);if(!o||o.sid!==sid||o.over||typeof b64!=='string'||b64.length>8000)return;let s;try{s=atob(b64)}catch{return}if(!s.length)return;
 const b=ac.createBuffer(1,s.length,16000),x=b.getChannelData(0);for(let i=0;i<s.length;i++)x[i]=U[s.charCodeAt(i)];
 const n=ac.createBufferSource();n.buffer=b;n.connect(o.d);if(o.at<ac.currentTime+.02)o.at=ac.currentTime+.25;n.start(o.at);o.at+=b.duration}
// koniec nagrania: dograj bufor, potem domknij rozpoznawanie
export function earEnd(key,sid){const o=S.get(key);if(!o||o.sid!==sid||o.over)return;const ms=Math.max(0,(o.at-ac.currentTime)*1000)+250;o.tm.push(setTimeout(()=>{try{o.R.stop()}catch{}},ms),setTimeout(o.end,ms+3500))}
export function earStop(key){const o=S.get(key);if(o)o.end()}
