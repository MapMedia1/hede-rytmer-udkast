// De skræddersyede steder på undersiderne (verden.py): crewkortet og lyskæderne
(()=>{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Bliv frivillig: navnet på crewkortet, og foreningens, hvis man skriver for den. Lange navne bliver mindre, så de kan være der
const c=$('[data-crew]');if(c){const fo=$('.tilmeld'),cf=$('[data-crewf]'),n=fo.elements.Navn,g=fo.elements.Forening,saet=()=>{const t=n.value.trim();c.textContent=t||'Dit navn';c.style.setProperty('--l',Math.max(7,...c.textContent.split(/\s+/).map(x=>x.length)));cf.textContent=g&&!g.disabled?g.value.trim():''};fo.addEventListener('input',saet);fo.addEventListener('change',saet);saet()}
// Foreningen: peg på en pære, og se, hvem den er til
$$('.kaede').forEach(k=>{const m=document.createElement('i');m.className='maerke';m.hidden=true;k.querySelector('.snore').append(m);
 k.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;let b=null,d=26;k.querySelectorAll('circle').forEach(c=>{const r=c.getBoundingClientRect(),x=Math.hypot(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2);if(x<d){d=x;b=c}});k.querySelector('.tid')?.classList.remove('tid');m.hidden=!b;if(!b)return;b.classList.add('tid');const s=m.parentNode.getBoundingClientRect(),r=b.getBoundingClientRect();m.textContent=b.dataset.navn;m.style.left=Math.max(m.offsetWidth/2,Math.min(s.width-m.offsetWidth/2,r.x+r.width/2-s.x))+'px';m.style.top=r.y-s.y+'px'});
 k.addEventListener('pointerleave',()=>{m.hidden=true;k.querySelector('.tid')?.classList.remove('tid')})})
})();
