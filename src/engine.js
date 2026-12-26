// Spelregels. Draait alleen op de telefoon van de spelleider. act(S, a) past de stand S aan en geeft true als er iets veranderde.
const rnd=n=>Math.floor(Math.random()*n);
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const DUEL=[['✂️','Steen, papier, schaar','Wie het eerst twee keer wint.'],['🎤','Kerstliedbattle','Zing om de beurt een regel. Wie vastloopt of herhaalt, verliest.'],['🎅','Kerstman zegt','Doe de opdracht alleen na “Kerstman zegt”. Fout? Dan verlies je. Tien keer goed? Dan win je.'],['👀','Sneeuwbalstaren','Kijk elkaar aan. Wie knippert of lacht, verliest.'],['🎁','Inpakrace','Pak allebei iets in. Wie het eerst netjes klaar is, wint.'],['🧝','Elfenstem','Zeg “Vrolijk kerstfeest” met je gekste stem. Een ander paartje kiest de winnaar.']];
const ACTIE={kk:['🎅','Kerstmans keuze','Kies twee spelers. Zij moeten ruilen.'],grinch:['😈','Grinch','Ruil met iemand naar keuze. Jullie cadeaus zijn bevroren tot jij weer aan de beurt bent.'],spiegel:['🪞','Spiegel','Doe de laatste ruil nog eens, maar met twee andere spelers.'],maretak:['🌿','Maretak','Kies een partner. Ruil en geef elkaar een high five.'],sneeuw:['❄️','Sneeuwdag','Iedereen geeft zijn cadeau één plek naar links. Cadeaus op slot blijven liggen.'],voelen:['🖐️','Even voelen','Voel 5 seconden aan een cadeau. Niet schudden! Ruil het daarna met dat van jou.'],vries:['🧊','Bevriezen','Kies een cadeau. Het mag drie beurten niet geruild worden.'],terug:['⏪','Terugdraaien','De laatste ruil gaat terug.'],elf:['🧝','Kerstelf','Kies een hulpje en ruil. Daarna mag je hulpje ook met iemand ruilen.'],joker:['🃏','Joker','Kies zelf een regel.']};
const DOB=['','Ruil met de persoon links van je.','Ruil met de persoon rechts van je.','Ruil met iemand naar keuze.','Trek een actiekaart!','Kies twee anderen. Zij moeten ruilen.','Ruil met iemand naar keuze en gooi nog een keer.'];
const DOE=['Klap in je handen','Draai een rondje','Spring één keer','Raak je neus aan','Steek je tong uit','Sta op één been','Zwaai naar iemand','Lach als de Kerstman: ho ho ho','Doe een rendier na','Rij op een slee','Raak je tenen aan','Doe je ogen dicht','Maak een gewei met je handen','Geef jezelf een knuffel','Bibber van de kou','Steek je armen omhoog','Dans als een elf','Bevries als een sneeuwpop'];
const WOORD=['Sneeuwman','Kerstsok','Maretak','Slee','Rendier','Zuurstok','Kerstbal','Open haard','Sneeuwbal','Kerstkrans','Peperkoekman','Kerstman','Elf','Ster','Cadeau','Sneeuwvlok','IJspegel','Schoorsteen','Kerstmuts','Kaars','Kerstboom','Slinger','Schaatsen','Kalkoen','Engel','Kerstkaart','Warme chocolademelk','Vuurwerk','Kerstlied','Lampjes','Oliebol','Handschoenen','Sjaal','Skiën','Pinguïn','IJsbeer','Inpakpapier','Kerstbel','Toetje','Trui','Dansen','Sneeuwschuiver','Champagne','Koekjes bakken','Slapen'];
const LIED=['Jingle Bells','Stille nacht','O denneboom','Feliz Navidad','Last Christmas','All I Want for Christmas Is You','Rudolph the Red-Nosed Reindeer','Let It Snow','Driving Home for Christmas','White Christmas','We Wish You a Merry Christmas','Wonderful Christmastime','Do They Know It’s Christmas?'];
const TEAM=[['🦌','Team Rendier'],['🧝','Team Elf'],['⛄','Team Sneeuwpop']];
const MIN={story:2,duel:2,dice:3,team:4,end:2};
// Welke cadeaus ruilen we? 5, 10 of 15 euro, 0 = alle cadeaus. Hier pas je de waarde per spel en ronde aan.
const PLAN={story:()=>5,duel:g=>[5,10,15][g.r-1],dice:()=>15,team:g=>[5,10,0][g.r-1]};
const val=S=>{const g=S.G[S.ph],f=PLAN[S.ph];if(!g||!f||S.een)return null;const v=g.v!=null?g.v:f(g);return v==null?null:v};
const nieuw=(code,id,name)=>({code,n:1,ph:'lobby',host:id,P:[{id,name,tel:1}],G:{},bag:{}});
const pl=(S,id)=>S.P.find(p=>p.id===id),nm=(S,id)=>(pl(S,id)||{}).name||'?';
function trek(S,k,len){let b=S.bag[k];if(!b||!b.length)b=shuf([...Array(len).keys()]);const i=b.pop();S.bag[k]=b;return i}
/* ---- duels ---- */
function paren(S,g){const met=new Set(g.met),key=(a,b)=>[a,b].sort().join();let best,bs=1e9;
 for(let t=0;t<200&&bs;t++){const o=shuf(S.P.map(p=>p.id)),M=[];while(o.length>3||o.length==2)M.push(o.splice(0,2));if(o.length)M.push(o);
  let s=0;for(const m of M)for(let i=0;i<m.length;i++)for(let j=0;j<i;j++)s+=met.has(key(m[i],m[j]));if(s<bs)bs=s,best=M}
 for(const m of best)for(let i=0;i<m.length;i++)for(let j=0;j<i;j++)g.met.push(key(m[i],m[j]));
 delete g.v;g.r++;g.M=best.map(p=>({p:[...p].sort((a,b)=>(pl(S,b).tel||0)-(pl(S,a).tel||0)),d:trek(S,'duel',6),w:null,c:null}))}
/* ---- dobbelsteen ---- */
const vrij=(g,id)=>{const c=g.gift[id];return g.sw[c]<3&&!(g.fz[c]>g.tc)};
const vrijen=(g,not=[])=>g.o.filter(i=>!not.includes(i)&&vrij(g,i));
const stap=(g,k,who,x={})=>{g.step={k,who,...x}};
function ruil(S,g,a,b){[g.gift[a],g.gift[b]]=[g.gift[b],g.gift[a]];g.last=[a,b];g.log=`${nm(S,a)} ruilt met ${nm(S,b)}.`;
 for(const i of [a,b])if(++g.sw[g.gift[i]]==3)g.log+=` 🔒 Cadeau bij ${nm(S,i)} gaat op slot: strik erom!`}
const klaar=g=>stap(g,'next',g.cur);
function regel(S,g,n){const me=g.cur,o=g.o,i=o.indexOf(me),L=o.length;
 if(n==4)return stap(g,'draw',me);
 if(n==5||!vrij(g,me)){const op=vrijen(g,[me]);if(op.length<2){g.log='Er kunnen geen twee anderen ruilen.';return klaar(g)}
  return stap(g,'two',me,{op,t:n==5?'Kies twee anderen. Zij ruilen.':'Jouw cadeau zit op slot. Kies twee anderen die ruilen.'})}
 const op=vrijen(g,[me]);if(!op.length){g.log='Er kan niemand ruilen.';return klaar(g)}
 if(n<3){const b=o[(i+(n==1?1:L-1))%L];if(vrij(g,b)){ruil(S,g,me,b);return klaar(g)}
  return stap(g,'one',me,{op,t:`Het cadeau van ${nm(S,b)} zit op slot. Kies iemand anders.`})}
 stap(g,'one',me,{op,t:'Met wie ruil je?'})}
function kan(g,c){const me=g.cur,v=vrijen(g),a=vrijen(g,[me]);
 if(c=='kk'||c=='sneeuw'||c=='joker')return v.length>1;if(c=='vries')return v.length>0;
 if(c=='spiegel')return !!g.last&&vrijen(g,g.last).length>1;if(c=='terug')return !!g.last&&g.last.every(i=>vrij(g,i));
 return vrij(g,me)&&a.length>0}
function kaart(S,g){const K=Object.keys(ACTIE);let b=g.bag.length?g.bag:shuf(K),i=b.findIndex(c=>kan(g,c));if(i<0){b=shuf(K);i=b.findIndex(c=>kan(g,c))}
 if(i<0){g.log='Geen enkele kaart kan nu.';return klaar(g)}
 const c=b.splice(i,1)[0],me=g.cur,a=vrijen(g,[me]);g.bag=b;g.card=c;
 if(c=='kk')return stap(g,'two',me,{op:vrijen(g),t:'Welke twee ruilen?'});
 if(c=='spiegel')return stap(g,'two',me,{op:vrijen(g,g.last),t:'Welke twee anderen ruilen?'});
 if(c=='vries')return stap(g,'one',me,{op:vrijen(g),t:'Welk cadeau wordt bevroren?'});
 if(c=='joker')return stap(g,'joker',me);
 if(c=='terug'){const [x,y]=g.last;for(const i of [x,y])g.sw[g.gift[i]]=Math.max(0,g.sw[g.gift[i]]-1);[g.gift[x],g.gift[y]]=[g.gift[y],g.gift[x]];g.last=null;g.weer=[x,y];g.log=`${nm(S,x)} en ${nm(S,y)} ruilen weer terug.`;return klaar(g)}
 if(c=='sneeuw'){const v=vrijen(g),old=v.map(i=>g.gift[i]);v.forEach((x,k)=>g.gift[v[(k+1)%v.length]]=old[k]);g.last=null;g.log='Iedereen geeft zijn cadeau naar links. Sla cadeaus op slot over.';return klaar(g)}
 stap(g,'one',me,{op:a,t:c=='elf'?'Wie is je hulpje?':'Met wie ruil je?'})}
function beurt(S,g){g.i++;g.tc++;g.roll=0;g.card=null;g.log='';
 if(vrijen(g).length<2){g.log='Bijna alles zit op slot.';return stap(g,'done',null)}
 if(g.i>=g.o.length)return stap(g,'done',null);
 g.cur=g.o[g.i];stap(g,'roll',g.cur)}
/* ---- teams ---- */
function teams(S){const n=S.P.length>5?3:2,T=Array.from({length:n},()=>[]);[...shuf(S.P.filter(p=>p.kid)),...shuf(S.P.filter(p=>!p.kid))].forEach((p,i)=>T[i%n].push(p.id));return T}
const speler=(S,g)=>{const t=g.T[g.tt],m=t.filter(i=>pl(S,i).tel);return shuf(m.length?m:t)[0]};
function wint(S,g,t){g.win=t;g.wins[t]++;g.q=shuf(g.T[t]);g.vrij=g.T.flatMap((x,i)=>i==t?[]:x);g.done=[];g.st='pick'}
function hoogste(S,g){const m=Math.max(...g.pts),w=g.pts.flatMap((p,i)=>p==m?[i]:[]);if(w.length==1)wint(S,g,w[0]);else{g.st='choose';g.op=w}}
/* ---- start ---- */
const START={story:()=>({k:0,w:''}),duel:S=>{const g={r:0,M:[],met:[]};paren(S,g);return g},
 dice:S=>{const o=S.P.map(p=>p.id);return{o,gift:Object.fromEntries(o.map((x,i)=>[x,i])),sw:o.map(()=>0),fz:o.map(()=>0),i:0,tc:0,cur:o[0],step:{k:'sit',who:null},roll:0,card:null,last:null,log:'',bag:[],r:1}},
 team:S=>{const T=teams(S);return{T,wins:T.map(()=>0),pts:T.map(()=>0),r:1,st:'teams',tt:0}},end:()=>({own:{},res:null,i:-1})};
function act(S,a,now=Date.now()){const by=a.by,host=by===S.host,ph=S.ph,g=S.G[ph];const ok=()=>{S.n++;return true};
 if(a.t=='join'){const name=String(a.name||'').replace(/\s+/g,' ').trim().slice(0,16);if(!name||typeof by!='string'||by.length>40)return false;let p=pl(S,by);
  if(p){if(p.name===name&&p.tel)return false;if(!S.P.some(q=>q!==p&&q.name.toLowerCase()==name.toLowerCase()))p.name=name;p.tel=1;return ok()}
  p=S.P.find(q=>q.name.toLowerCase()==name.toLowerCase());
  if(p){if(p.id===S.host||(p.tel&&!a.off))return false; // zelfde naam, andere telefoon: neem de plek over
   const s=JSON.stringify(S).split(JSON.stringify(p.id)).join(JSON.stringify(by));const N=JSON.parse(s);for(const k in S)delete S[k];Object.assign(S,N);pl(S,by).tel=1;return ok()}
  if(S.P.length>=30)return false;S.P.push({id:by,name,tel:1,kid:a.kid?1:0});return ok()}
 if(!pl(S,by))return false;
 if(host){
  if(a.t=='add'){const name=String(a.name||'').trim().slice(0,16);if(!name||S.P.some(q=>q.name.toLowerCase()==name.toLowerCase()))return false;S.P.push({id:'x'+Math.random().toString(36).slice(2,9),name,tel:0,kid:a.kid?1:0});return ok()}
  if(a.t=='kick'&&a.id!=S.host&&pl(S,a.id)){S.P=S.P.filter(p=>p.id!=a.id);S.G={};S.ph='lobby';return ok()}
  if(a.t=='kid'){const p=pl(S,a.id);if(!p)return false;p.kid=p.kid?0:1;return ok()}
  if(a.t=='een'){S.een=S.een?0:1;delete S.G.end;return ok()}
  if(a.t=='val'&&[0,5,10,15].includes(a.v)&&val(S)!=null&&val(S)!==a.v){
   if(ph=='dice'){if(!['sit','done'].includes(g.step.k))return false;g.sw=g.sw.map(()=>0);g.fz=g.fz.map(()=>0);g.last=null;g.log=''}
   g.v=a.v;return ok()}
  if(a.t=='go'){if(a.ph!='lobby'){if(!START[a.ph]||S.P.length<MIN[a.ph])return false;if(!S.G[a.ph]||a.re)S.G[a.ph]=START[a.ph](S)}S.ph=a.ph;return ok()}}
 if(!g)return false;
 if(ph=='story'){if(a.t=='sig'&&host){g.k=(a.i|0)+1;g.w=a.w;g.c=(g.c||0)+1;return ok()}return false}
 if(ph=='duel'){const m=g.M[a.m];
  if(a.t=='next'&&host&&g.r<3){paren(S,g);return ok()}
  if(!m||!(host||m.p.includes(by)))return false;
  if(a.t=='ander'&&m.w==null){m.d=trek(S,'duel',6);return ok()}
  if(a.t=='win'&&m.w==null&&m.p.includes(a.id)){m.w=a.id;return ok()}
  if(a.t=='kies'&&m.w!=null&&m.c==null&&(host||by==m.w)&&(a.id=='houd'||(m.p.includes(a.id)&&a.id!=m.w))){m.c=a.id;return ok()}
  if(a.t=='fout'&&m.w!=null&&m.c==null){m.w=null;return ok()}return false}
 if(ph=='dice'){const s=g.step;
  if(a.t=='begin'&&host&&s.k=='sit'){stap(g,'roll',g.cur);return ok()}
  if(a.t=='nog'&&host&&s.k=='done'&&vrijen(g).length>1){const n=S.P.map(p=>p.id).filter(i=>!g.o.includes(i));for(const i of n){g.o.push(i);g.gift[i]=g.sw.length;g.sw.push(0);g.fz.push(0)}g.i=-1;g.r++;g.tc--;beurt(S,g);return ok()}
  if(a.t=='skip'&&host&&s.who){g.again=0;beurt(S,g);return ok()}
  if(!s.who||!(host||by===s.who))return false;
  if(a.t=='roll'&&s.k=='roll'){g.roll=a.force||rnd(6)+1;g.card=null;g.log='';g.again=g.roll==6?1:0;regel(S,g,g.roll);return ok()}
  if(a.t=='draw'&&s.k=='draw'){kaart(S,g);return ok()}
  if(a.t=='joker'&&s.k=='joker'&&[1,2,3,5].includes(a.r)){regel(S,g,a.r);return ok()}
  if(a.t=='one'&&s.k=='one'&&s.op.includes(a.id)){const me=s.who;
   if(g.card=='vries'){g.fz[g.gift[a.id]]=g.tc+4;g.log=`🧊 Het cadeau van ${nm(S,a.id)} is drie beurten bevroren.`;klaar(g);return ok()}
   ruil(S,g,me,a.id);
   if(g.card=='grinch')for(const i of [me,a.id])g.fz[g.gift[i]]=g.tc+g.o.length;
   if(g.card=='elf'&&!s.elf){const op=vrijen(g,[a.id]);if(vrij(g,a.id)&&op.length){stap(g,'one',a.id,{op,elf:1,t:'Jij bent het hulpje! Wil jij ook ruilen?'});return ok()}}
   klaar(g);return ok()}
  if(a.t=='nee'&&s.elf){klaar(g);return ok()}
  if(a.t=='two'&&s.k=='two'&&a.a!=a.b&&s.op.includes(a.a)&&s.op.includes(a.b)){ruil(S,g,a.a,a.b);klaar(g);return ok()}
  if(a.t=='next'&&s.k=='next'){if(g.again){g.again=0;g.roll=0;g.card=null;stap(g,'roll',g.cur)}else beurt(S,g);return ok()}
  return false}
 if(ph=='team'){const T=g.T;
  if(a.t=='husselen'&&host&&g.st=='teams'){g.T=teams(S);return ok()}
  if(a.t=='verder'&&host){
   if(g.st=='teams'){g.st='wready';g.who=speler(S,g);return ok()}
   if(g.st=='wdone'){if(++g.tt<T.length){g.st='wready';g.who=speler(S,g)}else hoogste(S,g);return ok()}
   if(g.st=='picked'){delete g.v;g.r++;g.pts=T.map(()=>0);if(g.r==2){g.st='song';g.song=trek(S,'lied',LIED.length);g.buzz=null;g.uit=[]}else if(g.r==3)g.st='tready';else g.st='klaar';return ok()}
   if(g.st=='tready'){g.st='tower';g.tm=now+180000;return ok()}
   if(g.st=='tower'){g.st='choose';g.op=T.map((_,i)=>i);return ok()}return false}
  if(a.t=='ander'&&g.st=='wready'&&(host||by==g.who)){g.who=speler(S,g);return ok()}
  if(a.t=='start'&&g.st=='wready'&&(host||by==g.who)){g.st='word';g.tm=now+60000;g.w=trek(S,'woord',WOORD.length);return ok()}
  if(g.st=='word'&&(host||by==g.who)&&(a.t=='goed'||a.t=='over')&&now<g.tm&&a.w===g.w){if(a.t=='goed')g.pts[g.tt]++;g.w=trek(S,'woord',WOORD.length);return ok()}
  if(a.t=='tijd'&&host&&now>=g.tm){if(g.st=='word'){g.st='wdone';return ok()}if(g.st=='tower'){g.st='choose';g.op=T.map((_,i)=>i);return ok()}return false}
  if(g.st=='song'){const nw=()=>{g.song=trek(S,'lied',LIED.length);g.buzz=null;g.uit=[]};
   if(a.t=='buzz'&&!g.buzz&&!host&&a.song===g.song){const t=T.findIndex(x=>x.includes(by));if(t<0||g.uit.includes(t))return false;g.buzz=by;return ok()}
   if(!host)return false;
   if(a.t=='punt'&&T[a.k]){if(++g.pts[a.k]>=5)wint(S,g,a.k);else nw();return ok()}
   if(a.t=='mis'&&g.buzz){g.uit.push(T.findIndex(x=>x.includes(g.buzz)));g.buzz=null;return ok()}
   if(a.t=='lied'){nw();return ok()}return false}
  if(a.t=='team'&&host&&g.st=='choose'&&g.op.includes(a.k)){wint(S,g,a.k);return ok()}
  if(g.st=='pick'&&a.t=='pick'&&(host||by==g.q[0])&&(a.id=='houd'||g.vrij.includes(a.id))){const w=g.q.shift();if(a.id!='houd'){g.vrij=g.vrij.filter(i=>i!=a.id);g.done.push([w,a.id])}if(!g.q.length||!g.vrij.length)g.st='picked';return ok()}
  return false}
 if(ph=='end'){
  if(a.t=='own'&&!g.res){const id=host&&a.id?a.id:by;if(!pl(S,id))return false;const W=S.een?[0]:[5,10,15];g.own[id]=Array.isArray(a.v)?W.filter(x=>a.v.includes(x)):a.v?W:[];return ok()}
  if(a.t=='regel'&&host&&!g.res){const r=[];for(const v of S.een?[0]:[5,10,15]){const e=shuf(S.P.map(p=>p.id).filter(i=>[].concat(g.own[i]||[]).includes(v)));
   if(e.length==1){const b=shuf(S.P.map(p=>p.id).filter(i=>i!=e[0]))[0];r.push([e[0],b,v],[b,e[0],v])}else if(e.length>1)e.forEach((x,i)=>r.push([x,e[(i+1)%e.length],v]))}
   g.res=r;g.o=shuf(S.P.map(p=>p.id));return ok()}
  if(a.t=='uit'&&g.res&&(host||by==g.o[g.i])&&g.i<g.o.length){g.i++;return ok()}return false}
 return false}
if(typeof module!='undefined')module.exports={val,act,nieuw,ACTIE,vrijen,vrij,pl};
