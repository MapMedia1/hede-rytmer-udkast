// De skræddersyede steder på undersiderne (verden.py): crewkortet og lyskæderne
(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Praktisk info: hvert skilt hænger i ét søm. Rører man det, vipper det den vej, man skubber, og svinger til ro igen. Skubbene lægges oven i hinanden, så det aldrig hopper
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)$$('.vejviser li').forEach(l=>{const p=l.querySelector('.plade'),vip=(x,k)=>{const s=l.querySelector('.soem').getBoundingClientRect(),b=l.getBoundingClientRect(),v=(x<s.x+s.width/2?-1:1)*k*(.45+.55*Math.min(1,Math.abs(x-s.x)/(b.width*.45))),T=1900,B=[];
 for(let i=0;i<=48;i++){const t=i/48*T/1000;B.push({rotate:(v*1.32*Math.exp(-2.7*t)*Math.sin(t*10.4)*(1-i/48)).toFixed(3)+'deg'})}p.animate(B,{duration:T,composite:'add'})};
 l.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&vip(e.clientX,2.7));l.addEventListener('pointerdown',e=>vip(e.clientX,3.2));l.addEventListener('focusin',()=>{const a=document.activeElement;a.matches(':focus-visible')&&vip(a.getBoundingClientRect().x,1.8)})});
// Bliv frivillig: navnet på crewkortet, og foreningens, hvis man skriver for den. Lange navne bliver mindre, så de kan være der
const c=$('[data-crew]');if(c){const fo=$('.tilmeld'),cf=$('[data-crewf]'),n=fo.elements.Navn,g=fo.elements.Forening,saet=()=>{const t=n.value.trim();c.textContent=t||'Dit navn';c.style.setProperty('--l',Math.max(7,...c.textContent.split(/\s+/).map(x=>x.length)));cf.textContent=g&&!g.disabled?g.value.trim():''};fo.addEventListener('input',saet);fo.addEventListener('change',saet);saet()}
// Foreningen: peg på en pære, og se, hvem den er til
$$('.kaede').forEach(k=>{const m=document.createElement('i');m.className='maerke';m.hidden=true;k.querySelector('.snore').append(m);
 k.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;let b=null,d=26;k.querySelectorAll('circle').forEach(c=>{const r=c.getBoundingClientRect(),x=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2);if(x<d){d=x;b=c}});k.querySelector('.tid')?.classList.remove('tid');m.hidden=!b;if(!b)return;b.classList.add('tid');const s=m.parentNode.getBoundingClientRect(),r=b.getBoundingClientRect();m.textContent=b.dataset.navn;m.style.left=Math.max(m.offsetWidth/2,Math.min(s.width-m.offsetWidth/2,r.x+r.width/2-s.x))+'px';m.style.top=r.y-s.y+'px'});
 k.addEventListener('pointerleave',()=>{m.hidden=true;k.querySelector('.tid')?.classList.remove('tid')})})
})();
