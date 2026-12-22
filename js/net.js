// WebRTC przez PeerJS. Serwer pośredniczy tylko w nawiązaniu połączenia; treść gry leci telefon <-> laptop.
export const PRE='karp-swieta-';
const ABC='abcdefghjkmnpqrstuvwxyz23456789';
export const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>ABC[b%31]).join('');
export const cleanCode=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,8);
export function hostNet({code,onMsg,onClose,onState}){
 let peer,tries=0;
 const open=()=>{peer=new Peer(PRE+code,{debug:0});
  peer.on('open',()=>{tries=0;onState('ok')});
  peer.on('connection',c=>{let n=0,t0=Date.now();
   c.on('data',d=>{const now=Date.now();if(now-t0>1000){t0=now;n=0}if(++n>80||!d||typeof d!=='object')return;onMsg(c,d)});
   c.on('close',()=>onClose(c));c.on('error',()=>onClose(c))});
  peer.on('disconnected',()=>{onState('retry');setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},1500)});
  peer.on('error',e=>{if(e.type==='peer-unavailable')return;onState('retry',e.type);
   if(['unavailable-id','network','server-error','socket-error','socket-closed'].includes(e.type)&&(peer.destroyed||e.type==='unavailable-id')){peer.destroy();setTimeout(open,Math.min(8000,1500*++tries))}})};
 open();return{send:(c,m)=>{try{if(c.open)c.send(m)}catch{}}}}
export function joinNet({code,hello,onMsg,onState}){
 let peer,conn,last=0,dead=false,timer,busy=0;
 const retry=(ms=1500)=>{if(dead)return;clearTimeout(timer);onState('retry');timer=setTimeout(open,ms)};
 const open=()=>{if(dead)return;busy=Date.now();try{peer?.destroy()}catch{}const me=peer=new Peer({debug:0});
  me.on('open',()=>{if(me!==peer)return;const c=conn=me.connect(PRE+code,{reliable:true,serialization:'json'});
   c.on('open',()=>{last=Date.now();c.send(hello());onState('ok')});
   c.on('data',d=>{last=Date.now();if(d&&typeof d==='object'&&d.m!=='pong')onMsg(d)});
   c.on('close',()=>{if(me===peer)retry(800)})});
  me.on('error',e=>{if(me!==peer)return;if(e.type==='peer-unavailable')onState('none');if(!conn?.open||me.destroyed)retry(2500)})};
 const beat=()=>{if(dead)return;if(conn?.open){try{conn.send({m:'ping'})}catch{}if(Date.now()-last>9000)retry(0)}else if(Date.now()-busy>15000)retry(0)};
 setInterval(beat,2500);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(conn?.open){last=Math.max(last,Date.now()-6500);beat()}else if(Date.now()-busy>3000)retry(0)}});
 open();return{send:m=>{try{if(conn?.open)conn.send(m)}catch{}},stop(){dead=true;clearTimeout(timer);try{peer.destroy()}catch{}}}}
