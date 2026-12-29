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
// De tre dage (Antons ønske 26. dec 2026): billedet står stille. Peger man på et navn, er kunstnerens billede der med det samme, uden bevægelse og uden automatisk skift.
// Kun når musen selv flytter sig: ruller man forbi programmet, glider navnene ind under musen, og så skal der ingenting ske. Under festivalen er det den, der spiller nu, man ser.
const dage=$$('.dag').map(d=>({d,b:[...d.querySelectorAll('.pic img')],li:[...d.querySelectorAll('li')]}));if(!dage.length)return;
const hent=b=>{b.classList.add('hent');b.loading='eager';return(b.decode?b.decode():Promise.resolve()).catch(()=>0)};
const vis=(g,i)=>{const b=g.b[i];if(!b||g.vil===i)return;g.vil=i;g.li.forEach(l=>l.classList.toggle('vist',!!b.dataset.navn&&l.dataset.navn===b.dataset.navn));hent(b).then(()=>{if(g.vil===i)g.b.forEach(x=>x.classList.toggle('paa',x===b))})};
const nr=(g,l)=>l?g.b.findIndex(b=>b.dataset.navn===l.dataset.navn):-1;
let rullet=0,ur;addEventListener('scroll',()=>{rullet=performance.now();clearTimeout(ur)},{passive:true});
dage.forEach(g=>{const foerst=()=>{let i=nr(g,g.li.find(l=>l.hasAttribute('data-nu')));if(i<0)i=Math.max(0,g.b.findIndex(b=>!g.li.find(l=>l.dataset.navn===b.dataset.navn)?.classList.contains('aflyst')));if(i!==g.foerst){g.foerst=i;vis(g,i)}};foerst();
 const o=new MutationObserver(foerst);g.li.forEach(l=>{o.observe(l,{attributes:true,attributeFilter:['data-nu','class']});const i=nr(g,l);if(i<0)return;
  l.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!(e.movementX||e.movementY)||performance.now()-rullet<160||g.vil===i)return;clearTimeout(ur);ur=setTimeout(()=>vis(g,i),50)});l.addEventListener('pointerleave',()=>clearTimeout(ur));l.addEventListener('focusin',()=>vis(g,i))});
 g.d.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')g.b.forEach(hent)})}); // dagens billeder ligger klar, så skiftet sker med det samme
})();
