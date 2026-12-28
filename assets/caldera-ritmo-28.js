/* Muestras y avance continuo. Las lecciones se abren en el aula original. */
(()=>{
'use strict';
const $=(q,p=document)=>p.querySelector(q), all=(q,p=document)=>Array.from(p.querySelectorAll(q));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const quiet=()=>document.documentElement.classList.contains('quiet');
const pressed=(buttons,n)=>buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
const wire=(q,cb)=>{const buttons=all(q);buttons.forEach((b,i)=>b.addEventListener('click',()=>{pressed(buttons,i);cb(i,b)}))};
function appear(el,delay=0,y=15){
 if(!el?.animate||quiet()||reduced.matches)return;
 el.animate([{opacity:0,transform:'translateY('+y+'px)'},{opacity:1,transform:'translateY(0)'}],{delay,duration:540,easing:'cubic-bezier(.18,.78,.24,1)',fill:'backwards'});
}
wire('.profiles button',i=>{
 all('.pathways article').forEach((item,n)=>{item.hidden=i!==n;if(!item.hidden)appear(item,0,7)});
});
all('.facts [data-pane]').forEach(btn=>btn.addEventListener('click',()=>{
 const tab=$('#vdTab'+btn.dataset.pane);
 tab.click();tab.focus({preventScroll:true});$('#por-dentro').scrollIntoView({block:'start'});
}));
all('.quickBrands button').forEach(btn=>btn.addEventListener('click',()=>{
 const input=$('#vdSearch');input.value=btn.textContent;input.dispatchEvent(new Event('input'));$('#vdCount').scrollIntoView({block:'nearest'});
}));
wire('.quickCert button',(i,b)=>{
 const svg=$('.vdCert svg'),name=i?'CONDENSACIÓN':'TRADICIONAL';
 svg.setAttribute('aria-label','Ejemplo de certificado de finalización del curso de caldera '+(i?'de ':'')+name.toLowerCase());
 const title=svg.querySelector('text[y="800"]');
 title.textContent=i?'CURSO DE CALDERA DE CONDENSACIÓN':'CURSO DE CALDERA TRADICIONAL';appear($('.vdCert'),0,7);
});
const stage=$('.stage'),screen=$('.screen'),v=$('#trailer'),back=$('.backup'),dialog=$('#filmModal'),player=$('video',dialog);
const toggle=$('#motion'),initialIcon=toggle.innerHTML,chapters=all('.chapters button');
const posters=['assets/caldera-avance.jpg','assets/curso-tradicional.jpg','assets/curso-condensacion.jpg'];
let stopped=false,visible=false,blocked=false,slot=0,pending=null,timer=0,guard=0,at=0,rest=0,playing=false;
const wanted=()=>visible&&!stopped&&!document.hidden&&!document.body.classList.contains('amLock')&&!$('dialog[open]');
function select(i){
 if(slot===i)return;
 slot=i;pressed(chapters,slot);$('#legend').textContent=chapters[slot].getAttribute('aria-label');$('#shot').textContent='0'+(slot+1);
 if(timer)back.src=posters[slot];
 appear($('#legend'),0,6);
}
const animateBar=(i,x)=>chapters[i].style.setProperty('--elapsed',Math.max(.025,Math.min(1,x)));
function position(){
 if(timer||pending!==null||!visible)return;
 const t=v.currentTime||0;select(Math.min(2,Math.floor(t/7)));animateBar(slot,(t-slot*7)/7);
}
function posterLoop(){
 if(!wanted()||timer)return;
 screen.classList.add('still');back.src=posters[slot];at=performance.now();
 timer=setInterval(()=>{
   const now=performance.now();
   if(now-at+rest>=7000){at=now;rest=0;select((slot+1)%3)}
   animateBar(slot,(now-at+rest)/7000);
 },250)
}
function cancelPoster(){
 if(timer){clearInterval(timer);timer=0;rest+=performance.now()-at}
}
function watch(){
 clearTimeout(guard);guard=setTimeout(()=>{if(!playing)posterLoop()},2000)
}
function ready(){
 if(!wanted())return;
 clearTimeout(guard);cancelPoster();rest=0;playing=true;screen.classList.remove('still');position();
}
function sync(){
 const run=wanted();stage.classList.toggle('asleep',!run);
 if(!run){clearTimeout(guard);cancelPoster();playing=false;v.pause();return}
 if(blocked||v.error){posterLoop();return}
 if(!v.paused&&v.readyState>=3){ready();return}
 if(screen.classList.contains('still'))posterLoop();
 watch();
 v.play()?.catch(e=>{if(wanted()&&e.name!=='AbortError'){blocked=true;playing=false;posterLoop()}});
}
function seek(){if(pending===null)return;v.currentTime=pending;pending=null}
v.muted=true;v.defaultMuted=true;
v.addEventListener('playing',ready);
v.addEventListener('timeupdate',position);
v.addEventListener('seeked',position);
v.addEventListener('loadedmetadata',seek);
v.addEventListener('waiting',()=>{playing=false;if(wanted())watch()});
v.addEventListener('pause',()=>{playing=false;if(wanted())watch()});
v.addEventListener('error',()=>{blocked=true;posterLoop()});
chapters.forEach((btn,i)=>btn.onclick=()=>{
 rest=0;at=performance.now();select(i);back.src=posters[i];animateBar(i,.025);
 if(!v.error){blocked=false;pending=i*7+.1;if(v.readyState>=1)seek();sync()}
});
toggle.onclick=()=>{
 stopped=!stopped;document.documentElement.classList.toggle('quiet',stopped);
 toggle.title=stopped?'Reanudar efectos':'Pausar efectos';toggle.setAttribute('aria-label',toggle.title);
 toggle.innerHTML=stopped?'&#9654;':initialIcon;
 if(!stopped)blocked=false;
 sync();
};
$('.filmPlay').onclick=()=>{
 player.src='assets/presentacion-caldera.mp4';
 dialog.showModal();sync();player.play().catch(()=>{});appear(dialog);
};
dialog.addEventListener('close',()=>{player.pause();player.removeAttribute('src');player.load();sync()});
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
document.addEventListener('visibilitychange',sync);window.addEventListener('pageshow',sync);
const modalObserver=new MutationObserver(sync);
all('dialog').forEach(d=>modalObserver.observe(d,{attributes:true,attributeFilter:['open']}));
modalObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
if(window.IntersectionObserver){
 const io=new IntersectionObserver(entries=>{visible=entries[entries.length-1].isIntersecting;sync()});io.observe(screen);
}else{visible=true;sync()}
/* El precio y los enlaces no dependen de la animación. */
const root=document.documentElement, head=$('.topBar'), bar=$('.readLine'), frame=$('.stacked');
const ease='cubic-bezier(.18,.81,.22,1)';
const canMove=()=>!quiet();
const desktop=matchMedia('(hover:hover) and (pointer:fine)');
const scenes=all('.stage,#incluye,#planes,#caso,#precio,main>.final,.mbar');
const inView=new Set(scenes);
function updateEffects(){
 const hold=document.hidden||document.body.classList.contains('amLock')||!!$('dialog[open]');
 for(const scene of scenes)scene.classList.toggle('cdRest',hold||!inView.has(scene));
}
if(window.IntersectionObserver){
 const zones=new IntersectionObserver(entries=>{
  for(const e of entries){if(e.isIntersecting)inView.add(e.target);else inView.delete(e.target)}
  updateEffects()
 },{rootMargin:'70px 0px'});
 scenes.forEach(el=>zones.observe(el));
}
const covers=new MutationObserver(updateEffects);
[document.body,...all('dialog')].forEach(d=>covers.observe(d,{attributes:true,attributeFilter:['class','open']}));
document.addEventListener('visibilitychange',updateEffects);
window.addEventListener('pageshow',updateEffects);
let progressFrame=0;
function updateProgress(){
 progressFrame=0;
 const y=Math.max(scrollY,0),end=Math.max(root.scrollHeight-innerHeight,1);
 head.classList.toggle('cdScrolled',y>15);
 bar.style.transform='scaleX('+Math.min(1,y/end)+')';
}
function scheduleProgress(){if(!progressFrame)progressFrame=requestAnimationFrame(updateProgress)}
window.addEventListener('scroll',scheduleProgress,{passive:true});
window.addEventListener('resize',scheduleProgress);
if(window.ResizeObserver)new ResizeObserver(scheduleProgress).observe(document.body);
scheduleProgress();
const facts=$('.facts'), values=all('strong',facts).map(el=>[el,el.textContent]);
function countStats(){
 if(!canMove())return;
 const start=performance.now();
 for(const [el,value] of values){
  const item=el.parentElement;
  item.setAttribute('aria-label',item.textContent.trim());
  el.style.minWidth=Math.ceil(el.getBoundingClientRect().width)+'px';
  el.style.display='inline-block';
 }
 function count(now){
  const t=canMove()?Math.min(1,Math.max(0,(now-start)/1150)):1;
  const p=1-Math.pow(1-t,3);
  for(const [el,value] of values){
   if(t===1){el.textContent=value;el.style.removeProperty('min-width');el.style.removeProperty('display');continue}
   if(value.includes(' h ')){
    const [h,m]=value.split(' h ').map(Number),n=Math.round(p*(h*60+m));
    el.textContent=Math.floor(n/60)+' h '+String(n%60).padStart(2,'0');
   }else el.textContent=String(Math.round(p*Number(value)));
  }
  if(t<1)requestAnimationFrame(count)
 }
 requestAnimationFrame(count)
}
function reveal(el){
 if(!canMove()||!el.animate)return;
 if(el===facts){countStats();return}
 const same=el.matches('.vdClass,.courses article,.option,.wordmarks button,.guideList article,#faq details,.tbA');
 const order=same?Math.max(0,Array.from(el.parentNode.children).indexOf(el)):0;
 const delay=Math.min(order,6)*(el.matches('.wordmarks button,#faq details')?50:90);
 if(reduced.matches){
  const frames=el.matches('h2,.vdClass,.courses article,.errEquipo,.showcase')?
    [{opacity:.2,clipPath:'inset(0 0 82% 0)'},{opacity:1,clipPath:'inset(-10% -7% -14% -7%)'}]:[{opacity:.18},{opacity:1}];
  el.animate(frames,{duration:650,easing:ease,delay,fill:'backwards'});
  return
 }
 if(el.matches('h2,.vdClass,.courses article,.errEquipo,#planes .showcase')){
  const title=el.matches('h2');
  el.animate([
   {clipPath:'inset(0 0 '+(title?'93%':'46%')+' 0 round 6px)',opacity:.2,transform:'translateY('+(title?33:24)+'px)'},
   {clipPath:'inset(-10% -7% -14% -7% round 0)',opacity:1,transform:'none'}
  ],{duration:title?760:810,easing:ease,fill:'backwards',delay});
 }else if(el.matches('.kicker')){
  el.animate([{opacity:.12,transform:'translateX(-18px)'},{opacity:1,transform:'none'}],{duration:520,easing:ease,fill:'backwards'});
 }else appear(el,delay,el.matches('.wordmarks button')?18:27)
}
if(window.IntersectionObserver){
 const ioEnter=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return;
  ioEnter.unobserve(e.target);reveal(e.target)
 }),{threshold:.06,rootMargin:'0px 0px -2%'});
 all('.facts,main h2,main section:not(.stage) .kicker,.profiles,.pathways,.courses article,.guideList article,.vdTabs,.vdClass,#planes .showcase,.wordmarks button,.tbA,.errEquipo,.errPregunta,.people .talk,.result,.best,.option,#faq details,.final .actions').forEach(el=>ioEnter.observe(el))
}
function resetTilt(){frame.style.removeProperty('--tx');frame.style.removeProperty('--ty')}
function follow(el,tilt){
 let last=-Infinity;
 el.addEventListener('pointermove',e=>{
  if(!canMove()||!desktop.matches||e.pointerType!=='mouse'||e.timeStamp-last<32)return;
  last=e.timeStamp;
  const rect=el.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
  if(tilt){const factor=reduced.matches ? .32 : 1;frame.style.setProperty('--tx',((.5-y)*7*factor).toFixed(2)+'deg');frame.style.setProperty('--ty',((x-.5)*9*factor).toFixed(2)+'deg')}
  else{el.style.setProperty('--cx',(x*100).toFixed(1)+'%');el.style.setProperty('--cy',(y*100).toFixed(1)+'%')}
 },{passive:true});
 if(tilt)el.addEventListener('pointerleave',resetTilt);
}
follow($('.cinema'),true);all('.btn.primary,#join,.pitch .outline').forEach(b=>follow(b,false));
toggle.addEventListener('click',resetTilt);
reduced.addEventListener?.('change',resetTilt);


})();

;
;(() => {
  function initCatalog() {
    const root = document.getElementById('planes');
    if (!root) return;
    const one = (q, p = root) => p.querySelector(q);
    const all = (q, p = root) => Array.from(p.querySelectorAll(q));
    const grid = one('.tbG'), field = one('#findLesson'), filters = one('#filters');
    const info = one('#matchInfo'), status = one('#matchInfo span'), reset = one('#clearFilter');
    if (!grid || !field || !filters || !info || !status || !reset) return;
    const tabs = all('[data-section]', filters), brands = all('[data-brand]');
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const sections = all('.tbA', grid).map((box, i) => ({
      box,
      modules: all('details.tvM', box).map(d => ({
        d,
        title: norm(one('summary span', d)?.firstChild?.textContent || ''),
        items: all('.tvL li', d).map(item => ({
          item,
          text: norm((one('span', item) || item).textContent),
          keywords: i === 2 ? 'manualespdfdocumentos' : (i === 0 ? 'tradicional' : 'condensacion') + (item.classList.contains('fr') ? 'gratismuestra' : '')
        }))
      }))
    }));
    if (sections.length !== 3 || sections.some(s => !s.modules.length || s.modules.some(m => !m.items.length))) return;
    let category = 0, brand = '', saved = null;
    function render() {
      const terms = field.value.trim().split(/\s+/).map(norm).filter(Boolean);
      if (terms.length && !saved) saved = new Set(all('details[open]', grid));
      let total = 0, visible = 0;
      sections.forEach(({box, modules}, i) => {
        const enabled = category === 0 || category === i + 1;
        let count = 0;
        for (const {d, title, items} of modules) {
          let hits = 0;
          for (const {item, text, keywords} of items) {
            const match = enabled && terms.every(w => text.includes(w) || (!brand && (title.includes(w) || keywords.includes(w))));
            item.hidden = !match;
            if (match) hits++;
          }
          d.hidden = !hits;
          if (terms.length) d.open = !!hits;
          else if (saved) d.open = saved.has(d);
          count += hits;
        }
        box.hidden = !count;
        if (count) visible++;
        total += count;
      });
      if (!terms.length) saved = null;
      grid.classList.toggle('single', visible === 1);
      tabs.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.section) === category)));
      brands.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.brand === brand)));
      info.hidden = !terms.length && !category;
      status.textContent = !total ? 'Sin resultados. Prueba con otro tema o modelo.' :
        total + (total === 1 ? ' resultado' : ' resultados') + (brand ? ' para ' + brand : '');
    }
    tabs.forEach(b => b.addEventListener('click', () => {
      category = Number(b.dataset.section);
      if (brand || !category) field.value = '';
      brand = '';
      render();
    }));
    brands.forEach(b => b.addEventListener('click', () => {
      brand = brand === b.dataset.brand ? '' : b.dataset.brand;
      category = brand ? 1 : 0;
      field.value = brand;
      render();
      if (brand && grid.getBoundingClientRect().top > window.innerHeight - 150) filters.scrollIntoView({block:'start'});
    }));
    field.addEventListener('input', () => {
      if (brand) category = 0;
      brand = '';
      render();
    });
    reset.addEventListener('click', () => {
      category = 0;
      field.value = brand = '';
      render();
      field.focus({preventScroll:true});
    });
    if (field.value) render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCatalog, {once:true});
  else initCatalog();
})();

;
;(() => {
  'use strict';
  const panel = document.getElementById('caso');
  if (!panel) return;
  const part = panel.querySelector('#errParte');
  const result = panel.querySelector('#errResultado');
  const parts = [
    'Aquí se transfiere el calor al agua. En clase verás cómo cambia su diseño según la tecnología de la caldera.',
    'En el curso verás cómo se relaciona el ventilador con la secuencia de encendido y los sistemas de seguridad.',
    'El panel muestra avisos del equipo. El significado de cada código depende de la marca y del modelo.'
  ];
  const replies = [
    'Los años de uso dan contexto. Para interpretar el aviso necesitas la marca, el modelo y el código completo.',
    '¡Bien! Con esos datos puedes consultar el manual correcto. El código orienta el diagnóstico y las mediciones ayudan a confirmar la causa.',
    'La fecha aporta antecedentes. Para entender qué significa «Err», pide primero la marca, el modelo y el código completo.'
  ];
  function choose(selector, render) {
    const buttons = panel.querySelectorAll(selector);
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      render(button, index);
    }));
  }
  choose('.errPunto', (button, index) => {
    part.querySelector('b').textContent = button.getAttribute('aria-label');
    part.querySelector('span').textContent = parts[index];
  });
  choose('.errOpciones button', (button, index) => {
    result.hidden = false;
    result.querySelector('p').textContent = replies[index];
    if (result.getBoundingClientRect().bottom > window.innerHeight - 86) {
      result.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  });
  const dialog = panel.querySelector('#errVideo');
  const video = dialog.querySelector('video');
  panel.querySelector('#errVer').addEventListener('click', () => {
    dialog.showModal();
    video.play().catch(() => { /* Los controles siguen disponibles si el navegador exige otro toque. */ });
  });
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    video.pause();
    video.currentTime = 0;
  });
})();
