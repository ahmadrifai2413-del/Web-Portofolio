const q=(s,r=document)=>r.querySelector(s), qa=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const menu=q('#mobileMenu'),menuButton=q('#menuToggle');
function closeMenu(){menu?.classList.remove('open');menuButton?.setAttribute('aria-expanded','false')}
menuButton?.addEventListener('click',()=>menuButton.setAttribute('aria-expanded',String(menu?.classList.toggle('open'))));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
qa('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{closeMenu()}));
const sections=qa('main > section[id]'),links=qa('.nav-link');
function activeNav(){const marker=window.innerHeight*.36;let active=sections[0];for(const s of sections){if(s.getBoundingClientRect().top<=marker)active=s}if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-5)active=sections.at(-1);links.forEach(a=>{const yes=a.hash==='#'+active?.id;a.classList.toggle('active',yes);if(yes)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
let queued=false;window.addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;activeNav()})}},{passive:true});activeNav();
if('IntersectionObserver' in window&&!reduced.matches){document.documentElement.classList.add('motion-ready');const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-visible');observer.unobserve(e.target)}}),{threshold:.08});qa('.animate-on-scroll').forEach(x=>observer.observe(x));}
const toggle=q('#themeToggle'),root=document.documentElement;
try{if(localStorage.getItem('theme')==='light')root.classList.add('light')}catch{}
toggle?.setAttribute('aria-pressed',String(root.classList.contains('light')));
toggle?.addEventListener('click',()=>{const light=root.classList.toggle('light');toggle.setAttribute('aria-pressed',String(light));try{localStorage.setItem('theme',light?'light':'dark')}catch{}});
const stage=q('#portraitStage'),doom=q('#doomToggle'),state=q('#portraitState'),doomText=q('#doomText');let transitionTimer;
function setDoom(on){if(!stage||!doom)return;clearTimeout(transitionTimer);stage.classList.toggle('is-transitioning',!reduced.matches);stage.classList.toggle('is-doom',on);doom.setAttribute('aria-pressed',String(on));state.textContent=on?'02 / Doctor Doom':'01 / Portrait';doomText.textContent=on?'Return to portrait':'Reveal the alter ego';transitionTimer=setTimeout(()=>stage.classList.remove('is-transitioning'),1100)}
doom?.addEventListener('click',()=>setDoom(doom.getAttribute('aria-pressed')!=='true'));
const search=q('#projectSearch'),filters=qa('.filter-btn'),cards=qa('article.project-card');let filter='all';
function applyFilters(){const term=(search?.value||'').trim().toLowerCase();cards.forEach(c=>{const show=(filter==='all'||(c.dataset.category||'').toLowerCase().includes(filter))&&((c.dataset.title||'')+' '+c.textContent).toLowerCase().includes(term);c.hidden=!show;c.style.display=show?'':'none'});const folder=q('#projects .work-folder');if(folder)folder.open=true}
search?.setAttribute('aria-label','Search projects');search?.addEventListener('input',applyFilters);filters.forEach(b=>{b.setAttribute('aria-pressed',String(b.classList.contains('active')));b.addEventListener('click',()=>{filter=b.dataset.filter;filters.forEach(x=>{const on=x===b;x.classList.toggle('active',on);x.classList.toggle('bg-surface-variant/50',on);x.setAttribute('aria-pressed',String(on))});applyFilters()})});
const form=q('.contact-form'),status=q('#contactStatus');form?.addEventListener('submit',async e=>{e.preventDefault();const button=q('button[type=submit]',form);button.disabled=true;status.textContent='Sending…';try{const res=await fetch(form.action,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!res.ok)throw Error('Send failed');form.reset();status.textContent='Message sent. Thank you!'}catch{status.textContent='Could not send. Please try again or use the email link.'}finally{button.disabled=false}});
