// Kortet over pladsen. Skråt og levende på afstand, fladt og skarpt tæt på.
// Zoom: knib (telefon og pegefelt), cmd/ctrl + rul, knapperne, + og -. Træk for at flytte. Kun kortet zoomer, aldrig siden.
(()=>{const f=document.querySelector('[data-kort]');if(!f)return;
const $=q=>f.querySelector(q),v=$('.kort-vindue'),rum=$('.kort-rum'),p=$('.plan'),k=$('[data-fladt]'),skarp=$('.skarp'),lister=document.querySelector('.kortlister');
const tlf=matchMedia('(max-width:820px)'),rolig=matchMedia('(prefers-reduced-motion:reduce)');
const FORM=395/830,D=1700,RAD=Math.PI/180,mid=(a,b,t)=>a+(b-a)*t,ind=(x,a,b)=>Math.min(b,Math.max(a,x));
let W=1,H=1,s=1,T={x:0,y:0},b=1,maal=null,fl=0,flMaal=0,nu={x:0,y:0},mus={x:0,y:0},fart=null,loeb=0,sidst=0,ro=0,flisetid=0;
const stor=()=>f.classList.contains('stor');
const skraa=()=>{if(tlf.matches)return 0;const t=ind(1-(s-1)/1.1,0,1);return t*t*(3-2*t)*(1-fl)};
// kortets plads i vinduet ved zoom 1, og hældningen
const plads=()=>{const t=skraa(),w0=Math.min(W,H/FORM),w=mid(w0,.93*W,t),h=w*FORM;
 return{t,w,h,x:mid((W-w0)/2,.02*W,t),y:mid((H-w0*FORM)/2,-.005*H,t),a:(47-nu.y*10)*t*RAD,r:(-7+nu.x*10)*t*RAD}};
// fra et punkt på kortet (0-1) til vinduet ved zoom 1, og tilbage igen
const frem=(u,g)=>{const x=(u[0]-.5)*g.w,y=(u[1]-.55)*g.h,ox=g.x+g.w/2,oy=g.y+g.h*.55,x1=x*Math.cos(g.r)-y*Math.sin(g.r),y1=x*Math.sin(g.r)+y*Math.cos(g.r),m=D/(D-y1*Math.sin(g.a));
 return[W/2+(ox+x1-W/2)*m,H/4+(oy+y1*Math.cos(g.a)-H/4)*m]};
const tilbage=(q,g)=>{const ox=g.x+g.w/2,oy=g.y+g.h*.55,A=q[1]-H/4,y1=(A*D-D*(oy-H/4))/(D*Math.cos(g.a)+A*Math.sin(g.a)),m=D/(D-y1*Math.sin(g.a)),x1=(q[0]-W/2)/m+W/2-ox;
 const x=x1*Math.cos(g.r)+y1*Math.sin(g.r),y=-x1*Math.sin(g.r)+y1*Math.cos(g.r);return[x/g.w+.5,y/g.h+.55]};
const under=q=>tilbage([(q[0]-T.x)/s,(q[1]-T.y)/s],plads());
const top_=()=>ind(13280/(Math.min(W,H/FORM)*Math.min(devicePixelRatio||1,3)),6,12);
const hold=g=>{const led=(V,o,l)=>{const a=V-(o+l)*s,c=-o*s;return a>c?[(a+c)/2,(a+c)/2]:[a,c]},X=led(W,g.x,g.w),Y=led(H,g.y,g.h);
 T.x=ind(T.x,mid(X[0],W*(1-s),g.t),mid(X[1],0,g.t));T.y=ind(T.y,mid(Y[0],H*(1-s),g.t),mid(Y[1],0,g.t))};
const tegn=()=>{const g=plads(),q=s/b;hold(g);
 rum.style.transform=`translate(${T.x}px,${T.y}px) scale(${q})`;
 p.style.left=g.x*b+'px';p.style.top=g.y*b+'px';p.style.width=g.w*b+'px';
 const S=f.style;S.setProperty('--a',g.a/RAD+'deg');S.setProperty('--r',g.r/RAD+'deg');S.setProperty('--h',g.t*b);S.setProperty('--q',q);
 S.setProperty('--ps',tlf.matches?(VALG[valgt][1]?1.25:ind(mid(.42,1,(s-1)/2.6),.42,1)):mid(ind(W/1350,.64,.84),1,ind(s-1,0,1)));
 f.classList.toggle('tegnet',g.t<.01);f.classList.toggle('naer',s>1.7);v.classList.toggle('inde',s>1.01||stor());
 // rammen: runde hjørner, der lukker sig om kortet, når det bliver fladt
 const luft=-.3*g.t,kx=mid(Math.max(0,T.x+g.x*s),luft*W,g.t),ky=mid(Math.max(0,T.y+g.y*s),luft*H,g.t);
 S.setProperty('--luftk',Math.max(0,ky)*(1-g.t)+'px');
 v.style.clipPath=stor()?'none':g.t>.99?'none':`inset(${ky}px ${kx}px round ${getComputedStyle(document.documentElement).getPropertyValue('--r')||'20px'})`;
 {const n=s>1.3?'Vis hele kortet':flMaal?'Se kortet i 3D':'Se kortet fra oven';if(k.textContent!==n)k.textContent=n}
 zi.disabled=s>=top_()-.01;zu.disabled=s<=1.01;
 clearTimeout(ro);ro=setTimeout(fast,140)};
// telefonen får de to store billeder i 2000 px (bund-tlf og top-tlf, 40 % af vægten), og de skarpe stykker klarer resten
// når kortet ligger stille, tegnes det i den rigtige størrelse (så alt er skarpt), og de skarpe stykker hentes
const fast=ny=>{if(b!==s||ny===true){b=s;rum.style.width=W*b+'px';rum.style.height=H*b+'px';rum.style.perspective=tlf.matches?'none':D*b+'px';tegn();clearTimeout(ro)}stykker()};
const har=new Map();let taet=false;
const stykker=()=>{const g=plads(),w=g.w*s;if(!taet||g.t>.01||w*(devicePixelRatio||1)<($('.bund').naturalWidth||3320)*.8)return;const h=g.h*s,x0=T.x+g.x*s,y0=T.y+g.y*s,m=.15;flisetid++;
 for(let y=Math.max(0,Math.floor((-y0-H*m)/h*8));y<=Math.min(7,Math.floor((H*(1+m)-y0)/h*8));y++)for(let x=Math.max(0,Math.floor((-x0-W*m)/w*16));x<=Math.min(15,Math.floor((W*(1+m)-x0)/w*16));x++){
  const n=x+'-'+y;let i=har.get(n);if(!i){i=new Image();i.alt='';i.style.left=x*6.25+'%';i.style.top=y*12.5+'%';i.onload=()=>i.classList.add('her');i.onerror=()=>{i.remove();har.delete(n)};i.src=`img/kort/z/${n}.webp`;skarp.append(i);har.set(n,i)}i.t=flisetid}
 if(har.size>40)[...har].filter(([,i])=>i.t<flisetid).sort((a,c)=>a[1].t-c[1].t).slice(0,har.size-40).forEach(([n,i])=>{i.remove();har.delete(n)})};
const trin=nuTid=>{const dt=Math.min(50,nuTid-sidst||16);sidst=nuTid;const e=rolig.matches?1:1-Math.exp(-dt/85);let mere=false;
 nu.x+=(mus.x-nu.x)*e*.5;nu.y+=(mus.y-nu.y)*e*.5;if(Math.abs(mus.x-nu.x)+Math.abs(mus.y-nu.y)>.002)mere=true;
 if(Math.abs(flMaal-fl)>.002){fl+=(flMaal-fl)*e;mere=true}else fl=flMaal;
 if(maal){s=Math.exp(mid(Math.log(s),Math.log(maal.s),e));maal.p=[mid(maal.p[0],maal.m[0],e),mid(maal.p[1],maal.m[1],e)];
  const faerdig=Math.abs(Math.log(s/maal.s))<.0015&&Math.hypot(maal.p[0]-maal.m[0],maal.p[1]-maal.m[1])<.4;if(faerdig){s=maal.s;maal.p=maal.m}
  const q=frem(maal.u,plads());T={x:maal.p[0]-s*q[0],y:maal.p[1]-s*q[1]};if(faerdig)maal=null;else mere=true}
 if(fart){T.x+=fart.x*dt;T.y+=fart.y*dt;const d=Math.exp(-dt/170);fart.x*=d;fart.y*=d;if(Math.hypot(fart.x,fart.y)<.02||rolig.matches)fart=null;else mere=true}
 tegn();loeb=mere?requestAnimationFrame(trin):0};
const koer=()=>{if(!loeb){sidst=performance.now();loeb=requestAnimationFrame(trin)}};
// zoom til ny størrelse; punktet under q bliver, hvor det er (eller glider hen til m)
const zoom=(ny,q,m,u)=>{fart=null;u=u||under(q);if(!q){const z=frem(u,plads());q=[T.x+s*z[0],T.y+s*z[1]]}maal={s:ind(ny,1,top_()),u,p:q,m:m||q};koer()};
const her=e=>{const r=v.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},midt=()=>[W/2,H/2];
// telefon: man vælger, hvad man leder efter, og kortet viser kun det, stort og tæt på (Antons rettelse 21. dec 2026: kortet var for småt). Scenen er altid med, så man kan finde rundt
const VALG=[['Toiletter','w'],['Mad','m7 m8 m9'],['Barer','m0 m1 m2 m3 m4 m5 m6'],['Indgang','i1 i2 i3'],['Hjælp','s i3'],['V.I.P.','i6 i7 i11 i12'],['Nødudgange','n'],['Alt','']];
let valgt=0;const med=n=>{const l=VALG[valgt][1];return!l||l.split(' ').includes(n)};
// udsnittet, så alle de viste punkter er på skærmen
const udsnit=n=>{const l=[...p.querySelectorAll('.pin[data-n]')].filter(x=>n?x.dataset.n===n:VALG[valgt][1]?med(x.dataset.n)||x.dataset.n==='i9':x.matches('.i,.m,.w')&&x.dataset.n!=='i1'&&x.dataset.n!=='i12');
 const X=l.map(x=>x.style.getPropertyValue('--x')/100),Y=l.map(x=>x.style.getPropertyValue('--y')/100),a=Math.min(...X),c=Math.max(...X),d=Math.min(...Y),g=Math.max(...Y);
 return{u:[(a+c)/2,(d+g)/2],s:ind(Math.min(.72/Math.max(c-a,.01),.56*H/(Math.max(g-d,.01)*W*FORM)),Math.min(H/(W*FORM),2.4),5)}};
const maalop=()=>{const w=v.clientWidth,h=v.clientHeight;if(!w||!h||(w===W&&h===H))return;W=w;H=h;s=b=1;T={x:0,y:0};maal=fart=null;
 // telefon: start tæt på selve pladsen, så punkterne kan læses (hele kortet ses ved at knibe ud)
 if(tlf.matches){const o=udsnit();s=b=o.s;const z=frem(o.u,plads());T={x:W/2-s*z[0],y:H*.53-s*z[1]}}
 fast(true)};

const [zi,zu]=f.querySelectorAll('[data-zoom]');zi.onclick=()=>zoom((maal?maal.s:s)*1.9,midt());zu.onclick=()=>zoom((maal?maal.s:s)/1.9,midt());
v.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const d=ind(e.deltaY*(e.deltaMode?16:1),-60,60);zoom((maal?maal.s:s)*Math.exp(-d*(e.ctrlKey&&!e.metaKey?.012:.0042)),her(e))},{passive:false});
// Safari på Mac sender knib som egne hændelser; på iPhone skal de bare ikke zoome siden
{let s0=1;const u=e=>{e.preventDefault();return!fingre.size&&!tlf.matches};
 v.addEventListener('gesturestart',e=>{if(u(e))s0=s});v.addEventListener('gesturechange',e=>{if(u(e))zoom(s0*e.scale,her(e))});v.addEventListener('gestureend',u)}
const toFingre=e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()};v.addEventListener('touchstart',toFingre,{passive:false});v.addEventListener('touchmove',toFingre,{passive:false});
v.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const t=e.key,pil={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[t];
 if(t==='+'||t==='=')zi.click();else if(t==='-')zu.click();else if(t==='0')zoom(1,midt());else if(pil&&s>1.01){const m=midt();zoom(s,m,[m[0]+pil[0]*W*.25,m[1]+pil[1]*H*.25])}else return;e.preventDefault()});

// fingre og mus
const fingre=new Map();let knib=null,traek=null,flyttet=false;
const start=()=>{const q=[...fingre.values()];fart=null;maal=null;
 if(q.length>=2){const[a,c]=q,m=[(a[0]+c[0])/2,(a[1]+c[1])/2];knib={d:Math.hypot(a[0]-c[0],a[1]-c[1])||1,s,u:under(m)};traek=null;flyttet=true}
 else{knib=null;traek=q.length?{q:q[0],t:performance.now(),x:0,y:0,sum:0}:null}};
v.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('.kort-zoom'))return;if(!fingre.size)flyttet=false;fingre.set(e.pointerId,her(e));start()});
addEventListener('pointermove',e=>{if(!fingre.has(e.pointerId)){if(e.pointerType==='mouse'&&!tlf.matches&&v.contains(e.target)&&!fl){const q=her(e);mus={x:q[0]/W-.5,y:q[1]/H-.5};koer()}return}
 const q=her(e);fingre.set(e.pointerId,q);
 if(knib){const[a,c]=[...fingre.values()],m=[(a[0]+c[0])/2,(a[1]+c[1])/2];s=ind(knib.s*Math.hypot(a[0]-c[0],a[1]-c[1])/knib.d,1,top_());const z=frem(knib.u,plads());T={x:m[0]-s*z[0],y:m[1]-s*z[1]};koer()}
 else if(traek&&s>1.01&&(!tlf.matches||stor())){const n=performance.now(),dt=Math.max(1,n-traek.t),dx=q[0]-traek.q[0],dy=q[1]-traek.q[1];traek.sum+=Math.hypot(dx,dy);if(traek.sum>5&&!flyttet){flyttet=true;v.classList.add('traek')}
  T.x+=dx;T.y+=dy;traek.x=mid(traek.x,dx/dt,.4);traek.y=mid(traek.y,dy/dt,.4);traek.q=q;traek.t=n;koer()}});
const slip=e=>{if(!fingre.delete(e.pointerId))return;const t=traek;if(!fingre.size){v.classList.remove('traek');if(t&&flyttet&&performance.now()-t.t<60&&s>1.01)fart={x:t.x,y:t.y};knib=traek=null;if(s<1.06&&s>1)zoom(1,midt());else koer()}else start()};
addEventListener('pointerup',slip);addEventListener('pointercancel',slip);
v.addEventListener('pointerleave',()=>{mus={x:0,y:0};koer()});
v.addEventListener('dblclick',e=>{if(!e.target.closest('.pin,.kort-zoom')&&!tlf.matches)zoom(s*2.2,her(e))});
v.addEventListener('dragstart',e=>e.preventDefault());

// punkterne
const luk=()=>p.querySelectorAll('.pin.aaben').forEach(x=>x.classList.remove('aaben'));
v.addEventListener('click',e=>{if(e.target.closest('.kort-zoom'))return;if(flyttet){flyttet=false;return}
 let x=e.target.closest('.pin:not(.o,.dulgt)');
 // en finger er bred: det nærmeste punkt inden for 34 px tæller med
 if(tlf.matches&&!x){let m=34;p.querySelectorAll('.pin:not(.o,.dulgt)>span').forEach(i=>{const r=i.getBoundingClientRect(),d=Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2);if(r.width&&d<m){m=d;x=i.parentNode}});
  if(!x&&!stor()){$('[data-stor]').click();return}}
if(!x)return;const var_=x.classList.contains('aaben');luk();if(var_)return;
 const r=x.getBoundingClientRect(),a=v.getBoundingClientRect(),l=r.left-a.left;x.style.setProperty('--lx',(l<120?120-l:l>W-120?W-120-l:0)+'px');x.classList.add('aaben');
 if(s>1.7&&r.top-a.top<110&&(!tlf.matches||stor())){const q=[l,r.top-a.top];zoom(s,q,[l,Math.min(H-20,120)])}});
document.addEventListener('click',e=>{if(!e.target.closest('.pin,[data-vis-pin]'))luk()});
const lys=n=>{p.querySelectorAll('.pin.lys').forEach(x=>x.classList.remove('lys'));const l=n?[...p.querySelectorAll(`.pin[data-n="${n}"]`)]:[];l.forEach(x=>x.classList.add('lys'));return l};
if(lister)lister.addEventListener('click',e=>{const x=e.target.closest('[data-vis-pin]');if(!x)return;luk();const l=lys(x.dataset.visPin);
 if(tlf.matches){const o=udsnit(x.dataset.visPin);zoom(l.length===1?4:o.s,null,[W/2,H*.56],o.u);if(l.length===1)l[0].classList.add('aaben')}else
 if(l.length===1&&(tlf.matches||s>1.01))zoom(Math.max(s,tlf.matches?4.5:2.8),null,[W/2,H*.62],[l[0].style.getPropertyValue('--x')/100,l[0].style.getPropertyValue('--y')/100]);else if(s>1.01)zoom(1,midt());
 const r=v.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)f.scrollIntoView({block:'center',behavior:rolig.matches?'instant':'smooth'})});

// fra oven, og stort kort på telefon
k.addEventListener('click',()=>{if(s>1.3){zoom(1,midt());return}flMaal=flMaal?0:1;if(flMaal)mus={x:0,y:0};f.classList.toggle('fladt',!!flMaal);koer()});
{const ks=$('[data-stor]'),lk=document.createElement('button'),ark=f.closest('section')||f;lk.type='button';lk.className='knap lille luk-stor';lk.textContent='Luk kortet';f.append(lk);
 const saet=til=>{f.classList.toggle('stor',til);ark.style.zIndex=til?'1000':'';ark.style.overflow=til?'visible':'';/* Safari skærer et fastlåst felt af ved en forælder med overflow:clip */document.documentElement.style.overflow=til?'hidden':'';
  for(let x=f;x!==document.body;x=x.parentElement)for(const s of x.parentElement.children)if(s!==x)s.inert=til; // resten af siden ligger bag kortet, også for tastaturet
  luk();maalop();(til?lk:ks).focus({preventScroll:true})};
 ks.addEventListener('click',()=>saet(true));lk.addEventListener('click',()=>saet(false));addEventListener('keydown',e=>{if(e.key==='Escape'&&stor())saet(false)});
 tlf.addEventListener('change',()=>{if(stor())saet(false);W=0;maalop()});
 const tk=f.querySelector('figcaption span'),mac=/Mac/.test(navigator.platform),st=()=>{tk.textContent=tlf.matches?'Tryk på et mærke for at se, hvad det er.':`Hold ${mac?'⌘':'Ctrl'} nede og rul for at zoome. Træk for at flytte kortet.`};st();tlf.addEventListener('change',st)}
{const r=document.createElement('div');r.className='kortvalg';r.setAttribute('role','group');r.setAttribute('aria-label','Vis på kortet');
 const saetValg=n=>{valgt=n;luk();lys();const t=tlf.matches;[...r.children].forEach((k,i)=>k.setAttribute('aria-pressed',i===n));
  p.querySelectorAll('.pin').forEach(x=>x.classList.toggle('dulgt',t&&!!VALG[n][1]&&x.dataset.n!=='i9'&&(!med(x.dataset.n)||x.matches('.w[data-n=i3]'))));
  {const sc=p.querySelector('.pin[data-n=i9]>span');f.classList.toggle('udvalg',t&&!!VALG[n][1]);if(sc)sc.textContent=t&&VALG[n][1]?'Scene':'9'}
  if(lister){lister.querySelectorAll('li').forEach(l=>{const k=l.querySelector('[data-vis-pin]');l.hidden=t&&!!VALG[n][1]&&!(k&&med(k.dataset.visPin))});
   lister.querySelectorAll('h3').forEach(h=>h.hidden=t&&!!VALG[n][1]);[...lister.children].forEach(d=>d.hidden=t&&!!VALG[n][1]&&!d.querySelector('li:not([hidden])'))}
  if(t&&W>1){const o=udsnit();zoom(o.s,null,[W/2,H*.53],o.u)}};
 VALG.forEach(([navn],n)=>{const k=document.createElement('button');k.type='button';k.textContent=navn;k.onclick=()=>{saetValg(n);if(stor())k.scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'})};r.append(k)});
 v.before(r);const alt=()=>location.hash==='#kort-alt';saetValg(alt()?VALG.length-1:0);addEventListener('hashchange',()=>{if(alt())saetValg(VALG.length-1)});tlf.addEventListener('change',()=>saetValg(valgt))}
new ResizeObserver(maalop).observe(v);maalop();
// Kortet fylder 1-2 MB. Det hentes først, når man er på vej ned til det, så toppen af siden kommer med det samme på et dårligt net. Telefonen bruger kun ét af de tre lag
new IntersectionObserver((l,o)=>{if(!l.some(e=>e.isIntersecting))return;o.disconnect();taet=true;p.querySelectorAll('img[data-src]').forEach((i,n)=>{if(tlf.matches&&(n===1||n===2))return;i.src=tlf.matches?i.dataset.src.replace('.webp','-tlf.webp'):i.dataset.src});stykker()},{rootMargin:'900px 0px'}).observe(f);
tlf.addEventListener('change',()=>{if(taet)p.querySelectorAll('img[data-src]:not([src])').forEach(i=>i.src=i.dataset.src)});

// ?ret eller #ret: Anton trækker punkterne på plads og kopierer placeringerne (de gemmes i kort/placering.json)
if(/[?&#]ret\b/.test(location.search+location.hash)){fl=flMaal=1;f.classList.add('fladt','ret');tegn();k.hidden=true;
 const kn=document.createElement('button');kn.type='button';kn.className='knap lille';kn.textContent='Kopiér placeringerne';k.after(kn);
 let tag=null,ox=0,oy=0;p.addEventListener('pointerdown',e=>{const b=e.target.closest('.pin');if(!b)return;e.preventDefault();e.stopPropagation();tag=b;const a=b.getBoundingClientRect();ox=e.clientX-a.left;oy=e.clientY-a.top;b.setPointerCapture(e.pointerId)},true);
 p.addEventListener('pointermove',e=>{if(!tag)return;const r=p.getBoundingClientRect(),x=((e.clientX-ox-r.left)/r.width*100).toFixed(2),y=((e.clientY-oy-r.top)/r.height*100).toFixed(2);
  tag.style.setProperty('--x',x);tag.style.setProperty('--y',y);tag.dataset.flyttet=1;const fd=tag.previousElementSibling;if(fd&&fd.classList.contains('fod')){fd.style.setProperty('--x',x);fd.style.setProperty('--y',y)}});
 p.addEventListener('pointerup',()=>{tag=null});p.addEventListener('click',e=>{if(e.target.closest('.pin'))e.stopPropagation()},true);
 kn.addEventListener('click',()=>{const o={};p.querySelectorAll('.pin[data-id]').forEach(b=>o[b.dataset.id]=[+b.style.getPropertyValue('--x'),+b.style.getPropertyValue('--y')]);
  navigator.clipboard.writeText(JSON.stringify(o)).then(()=>{kn.textContent='Kopieret: sæt ind i chatten til N0AH'})})}
})();
