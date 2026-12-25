// Appen, holdet styrer siden fra. Tre faner: Nu, Program og Tekster. Al regning om tider ligger i ../tid.js, og alt gemmes gennem api.php.
// Reglen (Anton 23. dec 2026): her kan man kun ændre det, der findes i forvejen. Intet nyt kan oprettes.
(()=>{
const $=s=>document.querySelector(s),ark=$('#ark'),ramme=$('#ramme'),TIME=36e5,DAG=24*TIME;
// i udkastet kan man prøve en anden dag: besked/?tid=2027-05-28T19:45
const oensket=new URLSearchParams(location.search).get('tid'),start=Date.now(),NU=()=>oensket&&Date.parse(oensket+':00+02:00')?Date.parse(oensket+':00+02:00')+Date.now()-start:Date.now();
let S=null,dagValgt=null,saetning='',rammeKlar=false,opgave=null;
const h=(navn,egen={},...boern)=>{const e=document.createElement(navn);for(const [k,v] of Object.entries(egen))k in e&&k!=='list'?e[k]=v:e.setAttribute(k,v);e.append(...boern.filter(x=>x!=null&&x!==false));return e};
const tal=n=>String(n).padStart(2,'0'),lille=t=>t.toLowerCase(),mellem=x=>Math.min(1,Math.max(0,x));
const bsrc=s=>/^(data|blob):/.test(s)?s:'../'+s;
const adr=n=>n.toLowerCase().replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'.html'; // samme regel som byg.py
const klok=ms=>{const d=new Date(ms);return tal(d.getHours())+'.'+tal(d.getMinutes())};
const naar=ms=>{const d=new Date(ms),n=new Date(),dage=Math.round((new Date(d).setHours(0,0,0,0)-new Date(n).setHours(0,0,0,0))/DAG);
 return (dage===0?'':dage===1?'i morgen ':dage===-1?'i går ':d.toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long'})+' ')+'kl. '+klok(ms)};
const beskedNu=()=>S.drift.besked&&!(S.drift.til&&S.drift.til<Date.now())?S.drift:null;

async function kald(krop){const stop=new AbortController,u=setTimeout(()=>stop.abort(),krop?.ret?.data?60000:12000);let r,d;
 try{r=await fetch('api.php',{method:krop?'POST':'GET',cache:'no-store',signal:stop.signal,headers:krop?{'Content-Type':'application/json','X-Besked':'1'}:{},body:krop?JSON.stringify(krop):undefined});d=await r.json()}
 catch{throw Object.assign(Error('Der er ikke forbindelse. Prøv igen om lidt.'),{net:true})}finally{clearTimeout(u)}
 if(!r.ok)throw Object.assign(Error(d.fejl||'Noget gik galt. Prøv igen.'),{status:r.status});return d}
function kvit(t,ok){const k=$('#kvit');k.textContent=t;k.classList.toggle('ok',!!ok);if(ok){k.classList.remove('puls');void k.offsetWidth;k.classList.add('puls')}clearTimeout(kvit.u);kvit.u=setTimeout(()=>$('#kvit').textContent='',4500)}
function logInd(){$('#alt').hidden=$('#ud').hidden=$('#faner').hidden=true;$('#ind').hidden=false;if(ark.open){ark.close();logInd.arket=true}}
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
function vis(d){d.drift.tekst=obj(d.drift.tekst);d.drift.billede=obj(d.drift.billede);d.tekster??=[];S=d;$('#ind').hidden=true;$('#alt').hidden=$('#ud').hidden=$('#faner').hidden=false;tegn()}
function tag(d){vis(d);$('#net').hidden=true;try{localStorage.hrApp=JSON.stringify(d)}catch{}}
// uden net viser appen det, der sidst blev hentet. Man kan se alt, men ikke gemme.
function gemt(){try{const d=JSON.parse(localStorage.hrApp||'null');if(d?.drift&&d.dage){vis(d);return true}}catch{}return false}
// tegner kun igen, når noget er ændret, så en knap ikke forsvinder under fingeren
let sidst='';async function hent(){try{const d=await kald(),j=JSON.stringify(d)+!!(d.drift.til&&d.drift.til<Date.now());if(j===sidst&&S&&!$('#alt').hidden)$('#net').hidden=true;else{tag(d);sidst=j}}catch(f){if(f.status===401){try{delete localStorage.hrApp}catch{}logInd()}else{$('#net').hidden=false;if(!S&&!(f.net&&gemt()))$('#net').textContent=f.net?'Ingen forbindelse. Vi prøver igen af os selv.':f.message}}}

// ---- forsiden ----
function tegn(){const t=tilstand(S,NU(),S.drift),b=beskedNu();
 if(!dagValgt)dagValgt=(t.dag||t.D[0]).id;
 $('#besked-nu').replaceChildren(...(b?[h('div',{className:'nu'+(b.vigtig?' vigtig':'')},b.besked,h('small',{},b.til?'Forsvinder '+naar(b.til):'Står, til I fjerner den')),
   h('div',{className:'to'},h('button',{type:'button',className:'svag',onclick:()=>aabnBesked(b)},'Ret'),h('button',{type:'button',className:'svag',onclick:e=>direkte(e.target,{ret:{type:'besked',besked:''}},'Beskeden er fjernet')},'Fjern'))]
  :[h('button',{type:'button',className:'stor',onclick:()=>aabnBesked()},'Skriv en besked')]));
 $('#dage').replaceChildren(...t.D.map(d=>h('button',{type:'button','aria-pressed':String(d.id===dagValgt),onclick:()=>{dagValgt=d.id;tegn()}},d.navn)));
 const d=t.D.find(d=>d.id===dagValgt);
 const navn=(d,a)=>h('button',{type:'button',className:'raekke',onclick:()=>aabnNavn(d,a)},h('time',{},a.tid),h(a.aflyst?'s':'span',{},a.navn),a.aflyst||a.flyttet?h('b',{className:'ja'},a.aflyst?'Aflyst':'Ny tid'):h('b',{className:'ret'},'Ret'));
 const foto=(d,a)=>{const ny=S.drift.billede[a.navn],src=ny?bsrc(ny.src):a.img?'../img/h/'+a.img+'.webp':'';
  return h('button',{type:'button',className:'foto'+(ny?' nyt':''),'aria-label':'Skift billedet af '+a.navn,onclick:()=>aabnBillede(d,a)},src?h('img',{src,alt:'',loading:'lazy',style:ny?'object-position:'+ny.pos:''}):null,h('span',{},'Skift'))};
 $('#navne').replaceChildren(...d.acts.map(a=>h('li',{className:'med-foto'},foto(d,a),navn(d,a))));
 $('#idag').hidden=t.fase!=='live';if(t.fase==='live'){$('#h-idag').textContent=t.dag.navn;$('#idag-navne').replaceChildren(...t.dag.acts.map(a=>h('li',{},navn(t.dag,a))))}
 $('#tekster').replaceChildren(...S.tekster.map(x=>{const r=Object.keys(S.drift.tekst).some(k=>k.startsWith(x.id+':'));return h('li',{},h('button',{type:'button',className:'raekke',onclick:()=>aabnTekst(x)},h('span',{},x.navn),h('b',{className:r?'ja':'ret'},r?'Rettet':'Ret')))}));
 $('#billetter').replaceChildren(...[S.partout,...S.dage].map(x=>{const u=S.drift.udsolgt.includes(x.id);return h('li',{},h('button',{type:'button',className:'raekke',onclick:()=>aabnBillet(x,u)},h('span',{},x.navn),h('b',{className:u?'ja':'ret'},u?'Udsolgt':'Ret')))}));
 $('#log').replaceChildren(...(S.log.length?S.log.map(l=>h('li',{className:l.fortrudt?'fortrudt':''},h('p',{},l.hvad,h('small',{},l.hvem+', '+naar(l.t*1000))),l.kan&&!l.fortrudt&&h('button',{type:'button','aria-label':'Fortryd: '+l.hvad,onclick:e=>direkte(e.target,{fortryd:l.nr},'Det er fortrudt')},'Fortryd'))):[h('li',{},h('p',{},'Her kan I se, hvem der har ændret hvad.'))]));
}
// siger først til, når det rigtige indhold kan hentes af gæsterne
async function paaSiden(t){try{const d=await (await fetch('../drift.json?set='+S.drift.nr+'-'+Date.now(),{cache:'no-store'})).json();kvit((d.nr||0)>=S.drift.nr?t:'Gemt. Siden viser det om et øjeblik',true)}catch{kvit('Gemt',true)}}
async function direkte(knap,krop,t){knap.disabled=true;sidst='';try{tag(await kald(krop));await paaSiden(t);return true}catch(f){knap.disabled=false;if(f.status===401)logInd();else kvit(f.message);if(f.status===409)hent()}}

// ---- arket: felterne øverst, gæsternes side under ----
function aabn(titel,felter,o){opgave=o;$('#ark-h').textContent=titel;$('#felter').replaceChildren(...felter);ark.querySelector('.fejl').textContent='';$('#gem').disabled=false;$('#gem').textContent='Læg på siden';
 const side='../'+(o.side||'index.html')+'?ren'+(oensket?'&tid='+encodeURIComponent(oensket):'');if(ramme.dataset.side!==side){rammeKlar=false;ramme.dataset.side=side;ramme.src=side}ark.showModal();ark.querySelector('.ark-krop').scrollTop=0;proev()}
function proev(){if(!opgave)return;let {drift,vis,navn}=opgave.proeve();if($('.under')?.contains(document.activeElement))vis=navn=null; // skriver man på beskeden, vises toppen, hvor den står
 if(rammeKlar)ramme.contentWindow.postMessage({hrProeve:drift,vis,navn},location.origin)}
addEventListener('message',e=>{if(e.origin===location.origin&&e.source===ramme.contentWindow&&e.data?.hrKlar){rammeKlar=true;proev()}});
ark.querySelector('form').addEventListener('submit',async e=>{e.preventDefault();const fejl=ark.querySelector('.fejl'),o=opgave;fejl.textContent='';const mangler=o.tjek?.();if(mangler){fejl.textContent=mangler;return}
 const g=$('#gem');g.disabled=true;g.textContent='Gemmer';try{tag(await kald({ret:o.ret()}));o.faerdig?.();ark.close();await paaSiden('Det ligger på siden nu')}
 catch(f){if(f.status===401)logInd();else fejl.textContent=f.net?'Der er ikke forbindelse, så det er ikke sikkert, at det kom på siden. Prøv igen.':f.message}finally{g.disabled=false;g.textContent='Læg på siden'}});
$('#felter').addEventListener('focusin',()=>proev());$('#luk').onclick=()=>ark.close();$('#felter').addEventListener('input',()=>proev());$('#felter').addEventListener('submit',e=>e.preventDefault());

const FORSLAG=[['Pause for tordenvejr','Vi holder pause på grund af tordenvejr. Vi skriver her, når musikken går i gang igen.',true],['I gang igen','Musikken er i gang igen.',false],['Åbner senere','Vi åbner senere i dag. Vi skriver her, så snart vi ved hvornår.',true]];
// felterne til en besked: teksten, om den er vigtig, og hvornår den forsvinder
function beskedFelter(t,vigtig,tider,valgt){
 const tekst=h('textarea',{rows:t?2:3,maxLength:300,value:t,id:'f-tekst'}),v=h('input',{type:'checkbox',checked:vigtig}),tid=h('select',{id:'f-tid'}),hj=h('p',{className:'hjaelp'});
 tider.forEach(([n,ms])=>tid.add(new Option(n,ms)));tid.value=String(valgt);const til=()=>Number(tid.value),vis=()=>hj.textContent=til()?'Forsvinder '+naar(til())+'.':'I skal selv huske at fjerne den.';tid.onchange=()=>{vis();proev()};vis();
 return{tekst,v,til,saetTid:ms=>{tid.value=String(ms);vis()},ud:()=>({besked:tekst.value.trim().replace(/\s+/g,' '),vigtig:v.checked,til:til()}),boks:[h('label',{},'Hvad skal der stå?',tekst),h('label',{className:'kryds'},v,'Vigtig (rød og større)'),h('div',{},h('label',{},'Hvor længe?',tid),hj)]}}
function tider(){const nu=Date.now(),nat=new Date;nat.setHours(5,0,0,0);if(nat<=nu+TIME)nat.setDate(nat.getDate()+1);return[['1 time',nu+TIME],['3 timer',nu+3*TIME],['Til i nat',+nat],['1 uge',nu+7*DAG],['Til vi fjerner den',0]]}
function aabnBesked(b){const T=tider(),live=tilstand(S,NU(),S.drift).fase==='live';let valgt=T[live?1:3][1];if(b){if(b.til)T.unshift(['Som nu',b.til]);valgt=b.til||0}
 const f=beskedFelter(b?b.besked:saetning,b?b.vigtig:false,T,valgt);f.tekst.addEventListener('input',()=>{if(!b)saetning=f.tekst.value});
 const forslag=h('div',{className:'forslag',role:'group','aria-label':'Forslag'},...FORSLAG.map(([n,t,v])=>h('button',{type:'button',onclick:()=>{f.tekst.value=t;f.v.checked=v;if(!b){saetning=t;f.saetTid(T[1][1])}proev()}},n)));
 aabn(b?'Ret beskeden':'Ny besked',[forslag,...f.boks],{tjek:()=>f.ud().besked?'':'Skriv, hvad der skal stå.',ret:()=>({type:'besked',...f.ud()}),faerdig:()=>saetning='',proeve:()=>({drift:{...S.drift,...f.ud()}})})}

function aabnNavn(d,a){const plan=S.dage.find(x=>x.id===d.id).program.find(p=>p[1]===a.navn)[0],nu=a.aflyst?'aflyst':a.flyttet?'tid':'plan',b=beskedNu();
 const valg=(v,t)=>h('label',{},h('input',{type:'radio',name:'hvad',value:v,checked:v===nu}),t),felt=h('input',{type:'time',value:a.tid.replace('.',':'),id:'f-kl'}),tidBoks=h('label',{},'Ny tid',felt);
 const gruppe=h('fieldset',{className:'valg','aria-label':a.navn},valg('plan','Spiller kl. '+plan),valg('tid','Ny tid'),valg('aflyst','Aflyst'));
 const hvad=()=>gruppe.querySelector(':checked').value,tid=()=>hvad()==='tid'?felt.value.replace(':','.'):null;
 const slut=d.luk+45*6e4,naert=slut>Date.now()&&d.nul-NU()<7*DAG,T=tider();if(naert)T.unshift([`Til ${lille(d.navn)} er slut`,slut]);
 const med=h('input',{type:'checkbox',checked:!b}),f=beskedFelter('',false,T,naert?slut:T[3][1]),under=h('div',{className:'under'},f.boks[0],h('details',{},h('summary',{},'Flere valg'),h('div',{className:'under'},...f.boks.slice(1)))),medBoks=h('label',{className:'kryds'},med,'Skriv det også øverst på siden');
 const advar=b&&h('p',{className:'hjaelp'},'Der står allerede en besked: “'+b.besked+'” Den bliver erstattet.');let rettet=false;f.tekst.addEventListener('input',()=>rettet=true);
 const auto=()=>hvad()==='aflyst'?`${a.navn} er desværre aflyst ${lille(d.navn)}.`:`${a.navn} går på kl. ${tid()||plan} ${parseInt(tid()||plan)<6?'natten efter '+lille(d.navn):lille(d.navn)}.`;
 const frisk=()=>{const nyt=hvad()!==nu||(hvad()==='tid'&&tid()!==a.tid);tidBoks.hidden=hvad()!=='tid';medBoks.hidden=!nyt;under.hidden=!nyt||!med.checked;if(advar)advar.hidden=under.hidden;if(!rettet)f.tekst.value=auto()};
 gruppe.onchange=med.onchange=()=>{frisk();proev()};felt.addEventListener('input',frisk);
 aabn(a.navn,[gruppe,tidBoks,medBoks,advar||'',under],{
  tjek:()=>{if(hvad()==='tid'){if(!/^\d\d\.\d\d$/.test(tid()))return'Vælg en tid.';const t=parseInt(tid());if(t>=1&&t<Number(d.aabner))return`Pladsen er åben kl. ${d.aabner} til 01. Vælg en tid imellem.`}return!under.hidden&&!f.ud().besked?'Skriv, hvad der skal stå, eller fjern krydset.':''},
  ret:()=>({type:'navn',navn:a.navn,aflyst:hvad()==='aflyst',tid:tid(),...(under.hidden?{}:{besked:f.ud()})}),
  proeve:()=>{const n={...S.drift.nyTid};delete n[a.navn];if(tid()&&tid()!==plan)n[a.navn]=tid();return{vis:'#program',navn:a.navn,drift:{...S.drift,nyTid:n,aflyst:[...S.drift.aflyst.filter(x=>x!==a.navn),...(hvad()==='aflyst'?[a.navn]:[])],...(under.hidden?{}:f.ud())}}}});frisk();proev()}

function aabnBillet(x,u){const valg=(v,t)=>h('label',{},h('input',{type:'radio',name:'salg',value:v,checked:(v==='1')===u}),t),g=h('fieldset',{className:'valg','aria-label':x.navn},valg('0','Til salg'),valg('1','Udsolgt')),ja=()=>g.querySelector(':checked').value==='1';g.onchange=()=>proev();
 aabn(x.navn+', billet',[g,h('p',{className:'hjaelp'},'Det ændrer kun hjemmesiden. Salget lukker I selv på Billetsalg.dk.')],{ret:()=>({type:'billet',id:x.id,udsolgt:ja()}),proeve:()=>({vis:x.id==='partout'?'#billetter .kaempe':`[data-dag=${x.id}] .pris`,drift:{...S.drift,udsolgt:[...S.drift.udsolgt.filter(i=>i!==x.id),...(ja()?[x.id]:[])]}})})}

// ---- Tekster: ret teksten i et emne på Praktisk info. Der kan ikke laves nye emner eller nye afsnit. ----
function aabnTekst(x){const nu=f=>S.drift.tekst[x.id+':'+f.k]??f.tekst;let afs=0;
 const F=x.felter.map(f=>{const t=h('textarea',{rows:f.k==='kort'?2:4,maxLength:f.max,value:nu(f)}),tael=h('small',{className:'tael'}),vis=()=>{tael.textContent=t.value.length>f.max*.8?`${t.value.length} af ${f.max} tegn`:''};t.addEventListener('input',vis);vis();
   return{f,t,vis,boks:h('label',{},f.k==='kort'?f.navn:x.felter.length>2?'Afsnit '+(++afs):'Teksten',t,tael)}});
 const ud=f=>f.t.value.trim().replace(/\s+/g,' '),aendret=()=>F.filter(f=>ud(f)!==nu(f.f)),somFoer=h('button',{type:'button',className:'svag',onclick:()=>{F.forEach(f=>{f.t.value=f.f.tekst;f.vis()});skjul();proev()}},'Sæt teksten tilbage, som den var');
 const skjul=()=>somFoer.hidden=F.every(f=>ud(f)===f.f.tekst);$('#felter').addEventListener('input',skjul,{signal:(aabnTekst.stop?.abort(),aabnTekst.stop=new AbortController).signal});
 aabn(x.navn,[...F.map(f=>f.boks),somFoer,h('p',{className:'hjaelp'},'Den korte tekst står under overskriften. Gem først, når det står rigtigt herunder.')],{side:'praktisk.html',
  tjek:()=>F.some(f=>!ud(f))?'Teksten må ikke være tom.':aendret().length?'':'Der er ikke ændret noget.',
  ret:()=>({type:'tekst',id:x.id,felter:Object.fromEntries(aendret().map(f=>[f.f.k,ud(f)]))}),
  proeve:()=>{const t={...S.drift.tekst};F.forEach(f=>{if(ud(f)&&ud(f)!==f.f.tekst)t[x.id+':'+f.f.k]=ud(f);else delete t[x.id+':'+f.f.k]});return{vis:'#'+x.id,drift:{...S.drift,tekst:t}}}});skjul()}

// ---- Billedet af et navn: telefonen gør det let, før det sendes, og man vælger selv, hvad der altid skal kunne ses ----
async function lavBillede(fil){const b=await createImageBitmap(fil,{imageOrientation:'from-image'}).catch(()=>null);if(!b)throw Error('Billedet kunne ikke læses. Prøv et andet.');
 const s=Math.min(1,1800/Math.max(b.width,b.height)),c=Object.assign(document.createElement('canvas'),{width:Math.round(b.width*s),height:Math.round(b.height*s)});c.getContext('2d').drawImage(b,0,0,c.width,c.height);
 let blob;for(const q of [.84,.7,.55]){blob=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(blob&&blob.size<14e5)break}
 if(!blob||blob.size>=14e5)throw Error('Billedet fylder for meget. Prøv et andet.');
 const b64=await new Promise((ja,nej)=>{const l=new FileReader;l.onload=()=>ja(String(l.result).split(',')[1]);l.onerror=nej;l.readAsDataURL(blob)});
 return{b64,url:URL.createObjectURL(blob),bred:b.width}}
function aabnBillede(d,a){const nu=S.drift.billede[a.navn];let ny=null,pos=nu?nu.pos:'50% 30%';
 const img=h('img',{alt:''}),prik=h('i',{}),felt=h('button',{type:'button',className:'udsnit','aria-label':'Tryk på det, der altid skal kunne ses'},img,prik),hj=h('p',{className:'hjaelp'}),fejl=h('p',{className:'fejl',role:'alert'});
 const fil=h('input',{type:'file',accept:'image/*',hidden:true}),vaelg=h('button',{type:'button',className:nu?'svag':'stor',onclick:()=>fil.click()}),ord=()=>{vaelg.className=ny||nu?'svag':'stor';vaelg.textContent=ny||nu?'Vælg et andet billede':'Vælg et billede'};
 const tilbage=nu&&h('button',{type:'button',className:'svag',onclick:async e=>{if(await direkte(e.target,{ret:{type:'billede',navn:a.navn,nulstil:true}},'Det oprindelige billede er tilbage'))ark.close()}},'Brug det oprindelige igen');
 const tegnB=()=>{const src=ny?ny.url:nu?bsrc(nu.src):'';felt.hidden=hj.hidden=!src;if(src&&img.getAttribute('src')!==src)img.src=src;[prik.style.left,prik.style.top]=pos.split(' ');
  hj.textContent='Tryk på det, der altid skal kunne ses, fx ansigtet.'+(ny&&ny.bred<1200?' Billedet er lille, så det kan blive uskarpt på en stor skærm.':'')};
 felt.onclick=e=>{if(!e.detail)return;const r=img.getBoundingClientRect();pos=Math.round(mellem((e.clientX-r.left)/r.width)*100)+'% '+Math.round(mellem((e.clientY-r.top)/r.height)*100)+'%';tegnB();proev()};
 fil.onchange=async()=>{const f=fil.files[0];if(!f)return;fejl.textContent='';vaelg.disabled=true;vaelg.textContent='Gør billedet klar';try{const x=await lavBillede(f);if(ny)URL.revokeObjectURL(ny.url);ny=x;pos='50% 30%'}catch(x){fejl.textContent=x.message}vaelg.disabled=false;fil.value='';ord();tegnB();proev()};
 ord();aabn(a.navn+', billede',[felt,hj,vaelg,fil,fejl,tilbage||'',h('p',{className:'hjaelp'},'Brug kun billeder, I har lov til at bruge. Det nye billede står på forsiden og på '+a.navn+'s egen side.')],{side:adr(a.navn),
  tjek:()=>!ny&&!nu?'Vælg et billede først.':!ny&&pos===nu.pos?'Der er ikke ændret noget.':'',
  ret:()=>({type:'billede',navn:a.navn,pos,...(ny?{data:ny.b64}:{})}),
  proeve:()=>({vis:'.kunst',drift:{...S.drift,billede:{...S.drift.billede,...(ny||nu?{[a.navn]:{src:ny?ny.url:nu.src,pos}}:{})}}})});tegnB()}

// ---- fanerne i bunden ----
function fane(n){document.querySelectorAll('.fane').forEach(f=>f.hidden=f.id!=='f-'+n);document.querySelectorAll('#faner button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.fane===n)));try{sessionStorage.hrFane=n}catch{}}
$('#faner').addEventListener('click',e=>{const b=e.target.closest('button');if(b){fane(b.dataset.fane);scrollTo(0,0)}});
{let f='nu';try{f=sessionStorage.hrFane||f}catch{}fane(document.getElementById('f-'+f)?f:'nu')}

// ---- på hjemmeskærmen: appen har sit eget ikon og åbner uden browserens bjælker ----
{const paa=matchMedia('(display-mode:standalone)').matches||navigator.standalone===true,boks=$('#hent-app'),ios=/iPhone|iPad|iPod/.test(navigator.userAgent);let skjult=false,spoerg=null;try{skjult=!!localStorage.hrHentNej}catch{}
 const visBoks=t=>{if(paa||skjult)return;$('#hent-ord').textContent=t;boks.hidden=false};
 if(ios)visBoks('Tryk på Del nederst i Safari, og vælg “Føj til hjemmeskærm”. Så ligger den som en app med Hede Rytmers ikon.');
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();spoerg=e;$('#hent-ja').hidden=false;visBoks('Så ligger den som en app med Hede Rytmers ikon.')});
 $('#hent-ja').onclick=async()=>{if(!spoerg)return;spoerg.prompt();await spoerg.userChoice;spoerg=null;boks.hidden=true};
 $('#hent-nej').onclick=()=>{boks.hidden=true;try{localStorage.hrHentNej=1}catch{}};
 if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}

$('#ind').addEventListener('submit',async e=>{e.preventDefault();const f=$('#ind .fejl'),k=$('#ind button');f.textContent='';k.disabled=true;
 try{tag(await kald({log_ind:{navn:$('#navn').value,kode:$('#kode').value}}));$('#kode').value='';if(logInd.arket){logInd.arket=false;ark.showModal();proev()}}catch(x){f.textContent=x.message}finally{k.disabled=false}});
$('#ud').onclick=async()=>{try{await kald({log_ud:1});S=null;try{delete localStorage.hrApp}catch{}location.reload()}catch(f){kvit(f.message)}};
const igen=()=>{if(!document.hidden&&!ark.open&&$('#ind').hidden)hent()};
hent();setInterval(igen,20000);document.addEventListener('visibilitychange',igen);addEventListener('online',igen);addEventListener('offline',()=>$('#net').hidden=false);
})();
