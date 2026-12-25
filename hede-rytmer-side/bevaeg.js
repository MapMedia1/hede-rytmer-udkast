// Bevægelserne på siden. Alt indhold kan læses uden, og er "reducer bevægelse" slået til, står siden stille.
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],ro=matchMedia('(prefers-reduced-motion:reduce)').matches;
const H=document.documentElement,tlf=matchMedia('(max-width:820px)');
// Luk et vindue blødt: Safari fjerner et vindue med det samme, når det lukkes, så bevægelsen skal være færdig først
window.lukblidt=(d,efter)=>{if(!d.open||d.classList.contains('lukker'))return;const faerdig=()=>{if(!d.classList.contains('lukker'))return;d.classList.remove('lukker');d.close();efter?.()};d.classList.add('lukker');clearTimeout(d._lt);if(ro)faerdig();else d._lt=setTimeout(faerdig,320)};
// iPhone viser først svaret på et tryk (:active), når siden lytter efter berøring
document.body.addEventListener('touchstart',()=>{},{passive:true});
// Blødt rul med mus og hjul (Lenis, det samme som fabz.dk bruger). Fingeren på en telefon ruller, som den plejer, og paneler og kortet ruller selv.
// Står siden låst (et panel er åbent), holder Lenis selv pause (autoToggle).
if(!ro&&window.Lenis)window.rulning=new Lenis({autoRaf:true,autoToggle:true,lerp:.085,wheelMultiplier:.9,prevent:n=>!!n.closest?.('dialog,.kort')});
// Et link ned ad samme side ruller i et tempo, man kan følge: jo længere vej, jo længere tid. Roligt i gang og roligt på plads (Antons rettelse 21. dec 2026). Tilbage-knappen går op igen, hvor man kom fra.
if(window.rulning)document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||a.closest('dialog'))return;const m=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(!m||m.matches('dialog'))return;
 e.preventDefault();if(a.hash!==location.hash)history.pushState(null,'',a.hash);
 const y=Math.max(0,Math.min(m.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(m).scrollMarginTop)||0),document.documentElement.scrollHeight-innerHeight));
 rulning.scrollTo(y,{duration:Math.min(2.6,1.1+.35*Math.abs(y-scrollY)/innerHeight),easing:t=>(1-Math.cos(Math.PI*t))/2,onComplete:()=>{if(!m.hasAttribute('tabindex'))m.tabIndex=-1;m.focus({preventScroll:true})}})});
// toppen: gennemsigtig øverst, væk når man ruller ned, og tilbage når man ruller op
const top_=$('.top');let y0=scrollY;const rul=()=>{const y=Math.max(0,scrollY),d=y-y0;top_.classList.toggle('fast',y>60);if(Math.abs(d)>6||y<60){top_.classList.toggle('vaek',d>0&&y>innerHeight*.5);y0=y}};
addEventListener('scroll',rul,{passive:true});rul();top_.addEventListener('focusin',()=>top_.classList.remove('vaek'));
// Filmen øverst på forsiden. Den starter, når resten af siden er hentet, og kører kun, når man kan se den: ikke bag dagens kunstner under festivalen, og ikke når man har rullet forbi.
// Kan nettet ikke følge med, stopper den på det billede, den er nået til, i stedet for at hakke videre og hente 28 MB
{const film=$('video.scene'),h=$('.helt'),net=navigator.connection||{};if(film&&!ro&&!net.saveData&&!/2g|3g/.test(net.effectiveType)){let vil=false,ses=true,stop=0,ur;
 const styr=()=>{const skal=vil&&ses&&!h.classList.contains('har-art');if(!skal)clearTimeout(ur);if(skal&&film.paused)film.play().catch(()=>{});else if(!skal&&!film.paused)film.pause()};
 const opgiv=()=>{vil=false;if(film.videoWidth){const c=document.createElement('canvas');c.className='scene';c.width=film.videoWidth;c.height=film.videoHeight;try{c.getContext('2d').drawImage(film,0,0);film.after(c)}catch{}}film.pause();film.replaceChildren();film.removeAttribute('src');film.load()};
 film.addEventListener('waiting',()=>{if(!vil)return;clearTimeout(ur);if(++stop>3)opgiv();else ur=setTimeout(opgiv,4000)});film.addEventListener('playing',()=>clearTimeout(ur));
 addEventListener('load',()=>{film.muted=true;vil=true;if(!h.classList.contains('har-art'))film.preload='auto';styr()});
 new IntersectionObserver(([e])=>{ses=e.isIntersecting;styr()}).observe(h);new MutationObserver(styr).observe(h,{attributes:true,attributeFilter:['class']})}}
// menu på telefonen
const m=$('#menu');$('.menuknap').onclick=()=>m.showModal();m.addEventListener('click',e=>{const a=e.target.closest('a,button');if(a)a.pathname&&a.pathname!==location.pathname?m.close():lukblidt(m)});
// afsnit kommer ind én gang
if(!ro){const o=new IntersectionObserver(l=>l.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ind');o.unobserve(e.target)}}),{rootMargin:'0px 0px -8% 0px'});$$('[data-ind],[data-tegn]').forEach(e=>o.observe(e))}
// pærerne i Indelukket blinker kun, mens man kan se dem
{const s=$('.skov');if(s&&!ro)new IntersectionObserver(([e])=>s.classList.toggle('ses',e.isIntersecting)).observe(s)}
// billeder toner frem, når de er hentet, i stedet for at springe ind
if(!ro)$$('picture img[loading=lazy]').forEach(b=>{if(b.complete||b.closest('.pic'))return;b.classList.add('hentes');const klar=()=>b.classList.remove('hentes');b.addEventListener('load',klar,{once:true});b.addEventListener('error',klar,{once:true})});
// billedet i et vindue hentes, når dets flise er ved at komme frem på skærmen, så det er klar, før man trykker
{const o=new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;o.unobserve(e.target);const b=document.querySelector(e.target.hash+' .pf');if(b)b.loading='eager'}),{rootMargin:'300px 0px'});$$('a.flise[href^="#"]').forEach(f=>o.observe(f))}
// Program valgt i menuen på telefonen: dagene er lukkede, og man åbner selv den, man vil se. Kommer man rullende på forsiden, står de åbne.
// Valget gemmes i historikken, så dagen stadig er åben, når man går tilbage fra en kunstner
{const D=$('.dage'),husk=v=>history.replaceState({...history.state,dag:v},'');
 const saet=v=>{D.classList.add('vaelg');D.querySelectorAll('.dag').forEach(d=>{const paa=d.dataset.dag===v;d.classList.toggle('aaben',paa);let k=d.querySelector('.dagknap');if(!k){k=document.createElement('button');k.type='button';k.className='dagknap';k.setAttribute('aria-label',d.querySelector('h3').textContent);d.querySelector('.in').before(k);k.onclick=()=>skift(d)}k.setAttribute('aria-expanded',paa)})};
 const skift=d=>{const v=d.classList.contains('aaben')?'':d.dataset.dag,alle=[...D.children],lukket=alle.find(x=>!x.classList.contains('aaben')).offsetHeight,y=D.getBoundingClientRect().top+scrollY+(v?alle.indexOf(d)*lukket:0);saet(v);husk(v);if(window.rulning)rulning.scrollTo(y,{duration:.7,force:true});else scrollTo(0,y)};
 const vaelgDag=()=>{const v=D.querySelector('[data-idag]')?.dataset.dag||'';saet(v);return v};
 m.addEventListener('click',e=>{const a=e.target.closest('a[href$="#program"]');if(!a)return;if(D)vaelgDag();else try{sessionStorage.setItem('vaelgdag','1')}catch{}});
 if(D&&tlf.matches){let ny;try{ny=sessionStorage.getItem('vaelgdag');sessionStorage.removeItem('vaelgdag')}catch{}
  if(ny)husk(vaelgDag());else if(typeof history.state?.dag==='string')saet(history.state.dag)}}
// købslinjen på telefonen viser sig, når ingen anden købsknap kan trykkes. I programmet ligger næste dag ind over den forrige, så en knap tæller kun, når den ikke er dækket. Så længe man ruller gennem de tre dage, bliver linjen væk, for hver dag har sin egen knap samme sted
const kl=$('.koebnu');if(kl){const B=$$('main [data-billet]'),kan=e=>{const r=e.getBoundingClientRect();const D=e.closest('.dage:not(.vaelg)');if(D&&r.height){const q=D.getBoundingClientRect();return q.top<innerHeight*.6&&q.bottom>innerHeight*.4}if(!r.height||r.bottom<=0||r.top>=innerHeight)return false;const n=e.closest('.dag')?.nextElementSibling;return!(n?.classList.contains('dag')&&n.getBoundingClientRect().top<r.bottom)};
 // Den skifter roligt: frem, når der har været plads til den i 0,3 sek., og væk, når man holder stille ved en anden købsknap (eller er helt oppe). Ellers dykker den ud og ind ved hver dag i programmet
 let venter=0,ur=0,stille=0,vil;const oppe=()=>scrollY<200,saet=()=>{clearTimeout(ur);kl.classList.toggle('vaek',vil)},
  styr=()=>{venter=0;const skjul=oppe()||tlf.matches&&B.some(kan);if(vil===undefined){vil=skjul;saet()}else if(skjul!==vil){vil=skjul;clearTimeout(ur);if(!skjul)ur=setTimeout(saet,300)}
   clearTimeout(stille);if(vil&&!kl.classList.contains('vaek')){if(oppe())saet();else stille=setTimeout(()=>{if(vil)saet()},150)}},
  rul=()=>{venter||=requestAnimationFrame(styr)};addEventListener('scroll',rul,{passive:true});addEventListener('resize',rul);new MutationObserver(rul).observe(document.documentElement,{attributes:true,attributeFilter:['data-fase']});styr()}
// Fold-ud i Safari: den kan ikke selv glide til en højde, den ikke kender, så her måles højden først (Chrome og Edge klarer det i stil.css)
if(!ro&&!CSS.supports('interpolate-size','allow-keywords'))$$('details.fold,.krop details').forEach(d=>{let a;d.querySelector('summary').addEventListener('click',e=>{e.preventDefault();const fra=d.offsetHeight,aabn=!d.open||d.classList.contains('lukkes');a?.cancel();
 d.open=aabn;const til=d.offsetHeight;d.open=true;d.classList.toggle('lukkes',!aabn);d.style.overflow='clip';
 a=d.animate({height:[fra+'px',til+'px']},{duration:aabn?500:320,easing:aabn?'cubic-bezier(.16,1,.3,1)':'cubic-bezier(.4,0,.2,1)',fill:'both'});a.onfinish=()=>{if(!aabn)d.open=false;d.classList.remove('lukkes');d.style.overflow='';a.cancel()}})});
// De store tal på Foreningen, Partnere og Historien tæller op, første gang man ser dem. Pladsen er låst imens, så ordene ved siden af står stille, og ved et sideskift venter de, til striberne er på vej væk. Skærmlæsere og print får det rigtige tal
if(!ro){const T=$$('[data-tael]');let sidst=0,papir=false;const o=new IntersectionObserver(l=>l.forEach(x=>{if(!x.isIntersecting||papir)return;const e=x.target,til=+e.dataset.tael,b=e.closest('b');o.unobserve(e);(window.skiftet||Promise.resolve()).then(()=>{e.style.width=e.getBoundingClientRect().width+'px';e.textContent='0';e.classList.add('taelt');const start=sidst=Math.max(performance.now(),sidst+120);
  const trin=t=>{const p=papir?1:Math.min(1,Math.max(0,(t-start)/900));e.textContent=Math.round(til*(1-(1-p)**4));if(p<1)requestAnimationFrame(trin);else{e.style.width='';b.removeAttribute('role');b.removeAttribute('aria-label')}};requestAnimationFrame(trin)})}),{threshold:.5});
 T.forEach(e=>{const b=e.closest('b');b.setAttribute('role','img');b.setAttribute('aria-label',b.textContent);o.observe(e)});addEventListener('beforeprint',()=>{papir=true;T.forEach(e=>e.textContent=e.dataset.tael)});addEventListener('afterprint',()=>papir=false)}
// Praktisk info: vis, hvor man er
const led=$$('.ark nav a');if(led.length){const art=led.map(a=>document.getElementById(a.hash.slice(1))),her=()=>{let i=art.findLastIndex(a=>a.getBoundingClientRect().top<innerHeight*.35);if(innerHeight+scrollY>=document.body.scrollHeight-4)i=art.length-1;led.forEach((a,n)=>a.classList.toggle('her',n===Math.max(i,0)))};addEventListener('scroll',her,{passive:true});her()}
// De tre dage: navnet og billedet følges ad. Én dag skifter ad gangen, og musen på et navn henter dets billede.
const dage=$$('.dag').map(d=>({d,b:[...d.querySelectorAll('.pic img')],li:[...d.querySelectorAll('li')],nr:0,stop:false,lag:[]}));if(!dage.length)return;
const navn=(g,n)=>g.li.find(l=>l.dataset.navn===n);
function vaelg(g,i,selv){const b=g.b[i];if(!b)return;b.classList.add('hent');b.loading='eager';const nr=g.vil=i;(b.decode?b.decode():Promise.resolve()).catch(()=>0).then(()=>{if(g.vil===nr)skift(g,i,selv)})}
// Det nye billede lægger sig hen over det gamle med en ren kant i samme hældning som striberne i logoet, så man aldrig ser to billeder gennem hinanden (Antons regel). Musens navn lyser op med det samme, og billedet følger, så snart det forrige er på plads. g.lag er de billeder, der ligger oven på hinanden lige nu
function skift(g,i,selv){const b=g.b[i],nu=performance.now();clearTimeout(g.ur);g.li.forEach(l=>l.classList.toggle('vist',!!b.dataset.navn&&l.dataset.navn===b.dataset.navn));if(b===g.lag.at(-1))return;
 if(g.optaget>nu){g.ur=setTimeout(()=>{if(g.vil===i)skift(g,i,selv)},g.optaget-nu);return}
 const foerste=!g.lag.length,ryd=()=>g.lag.splice(0,g.lag.indexOf(b)).forEach(x=>x.classList.remove('paa'));g.bev?.finish();g.nr=i;g.lag=[...g.lag.filter(x=>x!==b),b];g.lag.forEach((x,n)=>x.style.zIndex=n+1);b.classList.add('paa');
 if(ro)return ryd();if(foerste){b.animate({opacity:[0,1]},{duration:900,easing:'ease-out'});return}
 const w=b.offsetWidth,h=b.offsetHeight,d=g.d.offsetWidth,s=h*.1584,skraa=getComputedStyle(b).transform!=='none',fra=skraa?(w-d+s)/2:0,til=skraa?(w+d+s)/2:w+s,kant=x=>`polygon(${-s}px 0,${x}px 0,${x-s}px 100%,${-s}px 100%)`,tid=selv?1200:800;
 g.optaget=nu+tid*.6;g.bev=b.animate({clipPath:[kant(fra),kant(til+3)]},{duration:tid,easing:selv?'cubic-bezier(.6,0,.1,1)':'cubic-bezier(.16,1,.3,1)'});g.bev.onfinish=ryd}
dage.forEach(g=>{const nu=g.d.querySelector('[data-nu]');vaelg(g,Math.max(0,g.b.findIndex(b=>nu&&b.dataset.navn===nu.dataset.navn)));g.li.forEach(l=>{const i=g.b.findIndex(b=>b.dataset.navn===l.dataset.navn);if(i<0)return;l.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')vaelg(g,i)});l.addEventListener('focusin',()=>{vaelg(g,i);g.rolig=Date.now()+8000})});
 g.d.addEventListener('pointerenter',e=>g.stop=e.pointerType==='mouse');g.d.addEventListener('pointerleave',()=>g.stop=false)});
const ses=new Set,o=new IntersectionObserver(l=>l.forEach(e=>e.isIntersecting?ses.add(e.target):ses.delete(e.target)),{threshold:.45});dage.forEach(g=>o.observe(g.d));
let tur=0;const naeste=()=>{if(document.hidden)return;for(let k=0;k<dage.length;k++){const g=dage[(tur+k)%dage.length];if(!ses.has(g.d)||g.stop||g.b.length<2||g.rolig>Date.now())continue;tur=(tur+k+1)%dage.length;
  const nu=g.li.find(l=>l.hasAttribute('data-nu'));if(nu){const i=g.b.findIndex(b=>b.dataset.navn===nu.dataset.navn);if(i>=0&&i!==g.nr)vaelg(g,i,true);return} // spiller nogen nu, er det dem, man ser
  for(let j=1;j<g.b.length;j++){const i=(g.nr+j)%g.b.length,n=g.b[i].dataset.navn;if(n&&navn(g,n)?.classList.contains('aflyst'))continue;return vaelg(g,i,true)}return}};
if(!ro)setInterval(naeste,2200);
})();
