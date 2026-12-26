// Verbinding tussen de telefoons, via een gratis openbare MQTT-server. Berichten zijn versleuteld met de lobbycode.
const LET='ABCDEFGHJKMNPQRSTUVWXYZ',SRV=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const srvOf=c=>LET.indexOf(c[0])<12?0:1;
const maakCode=s=>{const r=crypto.getRandomValues(new Uint32Array(5));return LET[(s?12:0)+r[0]%(s?11:12)]+[...r].slice(1).map(x=>LET[x%23]).join('')};
async function sleutel(code){const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(code),'PBKDF2',false,['deriveBits']);
 const b=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode('kerst-kaarten'),iterations:120000},k,384));
 return{key:await crypto.subtle.importKey('raw',b.slice(0,32),'AES-GCM',false,['encrypt','decrypt']),top:'kk/'+[...b.slice(32)].map(x=>x.toString(16).padStart(2,'0')).join('')}}
// net(code, rol, bericht(kanaal,data), status(aan)) ; kanaal s = stand van de spelleider, a = actie van een speler
async function net(code,host,onmsg,onstat){const {key,top}=await sleutel(code),dec=new TextDecoder(),enc=new TextEncoder();
 const c=mqtt.connect(SRV[srvOf(code)],{protocolVersion:5,clean:true,keepalive:20,connectTimeout:7000,reconnectPeriod:1500,clientId:'kk'+crypto.randomUUID().slice(0,18)});
 const sub=host?top+'/a':top+'/s';
 c.on('connect',()=>c.subscribe(sub,{qos:1},e=>onstat(!e)));c.on('close',()=>onstat(false));c.on('error',()=>onstat(false));
 let q=Promise.resolve();c.on('message',(t,m)=>{q=q.then(async()=>{if(!m.length)return onmsg(null);const u=new Uint8Array(m);onmsg(JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},key,u.slice(12)))))}).catch(()=>{})});
 let sq=Promise.resolve();
 return{send:o=>{sq=sq.then(async()=>{if(!c.connected)return;const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(JSON.stringify(o)))),u=new Uint8Array(12+d.length);u.set(iv);u.set(d,12);
   c.publish(host?top+'/s':top+'/a',u,{qos:1,properties:{messageExpiryInterval:20}})}).catch(()=>{})},
  wis:()=>c.publish(top+'/s','',{qos:1},()=>c.end()),end:()=>c.end(true),wek:()=>{if(!c.connected)c.reconnect()}}}
// Kies een server die nu werkt.
const probeer=i=>new Promise(r=>{const c=mqtt.connect(SRV[i],{protocolVersion:5,connectTimeout:5000,reconnectPeriod:0}),d=v=>{clearTimeout(t);c.end(true);r(v)},t=setTimeout(()=>d(false),6000);c.on('connect',()=>d(true));c.on('error',()=>d(false))});
// Probeer beide servers tegelijk. De eerste heeft 2 seconden voorrang.
const kiesServer=async()=>{const a=probeer(0),b=probeer(1);if(await Promise.race([a,new Promise(r=>setTimeout(r,2000,null))]))return 0;const w=await Promise.race([a.then(v=>v?0:-1),b.then(v=>v?1:-1)]);return w>=0?w:await a?0:await b?1:-1};
