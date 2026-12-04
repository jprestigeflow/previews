/* JPF film kit (Dec 3 2026). One scroll listener drives every scene. No libraries.
   A site adds its own opening with:  Film.scene(sectionEl, (p, wide) => { ...set styles from p (0..1)... })
   Helpers: Film.cl, Film.seg(p,a,b), Film.ez, Film.mix, Film.line(el,p,in0,in1,out0,out1,fromSvh) */
window.Film=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>cl((p-a)/(b-a)),ez=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const wideQ=matchMedia('(min-aspect-ratio:3/4)');
let lag=0;   // how far the eased scroll position trails the real one, px. Scenes read the eased one, so a mouse wheel's jumps glide.
const prog=el=>{const r=el.getBoundingClientRect();return cl(-(r.top+lag)/Math.max(1,r.height-innerHeight))};
const near=el=>{const r=el.getBoundingClientRect();return r.bottom>-250&&r.top<innerHeight+250};
const scenes=[];
/* crop(el,[top,right,bottom,left] in %,radiusPx,finalInsets): the same look as clip-path:inset(), but done with transforms only,
   so the GPU moves a ready-made picture instead of the browser repainting a mask every frame (clip-path on photos and video stutters). */
const crop=(el,v,R,vf)=>{if(!el._in){const c=el.firstElementChild,w=document.createElement('div');w.className='cropin';el.insertBefore(w,c);w.appendChild(c);el._in=w;el.classList.add('crop');const mv=c.tagName==='VIDEO'?c:c.querySelector&&c.querySelector('video');if(mv){const q=mv.play();q&&q.catch(()=>{})}}
  const sx=Math.max(.01,1-(v[1]+v[3])/100),sy=Math.max(.01,1-(v[0]+v[2])/100);
  el.style.transform=`translate3d(${v[3]}%,${v[0]}%,0) scale(${sx},${sy})`;el._in.style.transform=`scale(${1/sx},${1/sy}) translate3d(${-v[3]}%,${-v[0]}%,0)`;
  if(R){const f=vf||v,fx=1-(f[1]+f[3])/100,fy=1-(f[0]+f[2])/100,br=(sx<.999||sy<.999)?`${R/fx}px / ${R/fy}px`:'0';if(el._br!==br){el._br=br;el.style.borderRadius=br}}};
const scene=(el,fn)=>{if(el)scenes.push(()=>{if(near(el))fn(prog(el),wideQ.matches)})};
const each=fn=>scenes.push(fn);
const line=(el,p,a,b,c,d,from=18)=>{const i=ez(seg(p,a,b)),o=ez(seg(p,c,d));el.style.opacity=i*(1-o);el.style.transform=`translate3d(0,${mix(from,0,i)-o*9}svh,0)`};

$$('[data-tour]').forEach(t=>{const frs=$$('.fr',t),caps=$$('.c',t),ticks=$$('.ticks i',t);let cur=0;
  scene(t,p=>{const n=frs.length,x=p*n;
    frs.forEach((f,i)=>{const l=x-i,r=i?ez(seg(l,-.4,0)):1;const d=(1-r)*100;f.style.transform=`translate3d(0,${d}%,0)`;f.firstElementChild.style.transform=`translate3d(0,${-d}%,0) scale(${mix(1.16,1,cl((l+.4)/1.4))})`});
    const k=Math.min(n-1,Math.floor(x));if(k!==cur){caps[cur]&&caps[cur].classList.remove('on');caps[k]&&caps[k].classList.add('on');cur=k}
    ticks.forEach((tk,i)=>tk.style.setProperty('--f',cl(x-i)))})});

$$('[data-rail]').forEach(r=>{const tr=$('.track',r),bar=$('.railbar',r),imgs=$$('.card img',r);
  scene(r,p=>{const max=Math.max(0,tr.scrollWidth-innerWidth),e=ez(seg(p,.04,.96));tr.style.transform=`translate3d(${-max*e}px,0,0)`;bar&&bar.style.setProperty('--f',e);
    imgs.forEach(im=>{const b=im.parentElement.getBoundingClientRect();const k=cl((b.left+b.width/2)/innerWidth,-.5,1.5)-.5;im.style.transform=`translate3d(${k*-9}%,0,0)`})})});

$$('[data-openup]').forEach(w=>{const vid=$('.vid',w),vt=$('.vtxt',w),m=$('video,img',vid);
  scene(w,(p,wide)=>{const a=ez(seg(p,0,.55)),v0=wide?16:33,v1=wide?0:(+w.dataset.band||21);
    crop(vid,[mix(v0,v1,a),mix(9,0,a),mix(v0,v1,a),mix(9,0,a)],28,[v0,9,v0,9]);m.style.transform=`scale(${mix(1.2,1,a)})`;
    if(vt){const t=ez(seg(p,.25,.7));vt.style.opacity=t;vt.style.transform=`translate3d(0,${mix(40,0,t)}px,0)`}})});

$$('[data-words]').forEach(q=>{q.innerHTML='&ldquo;'+q.textContent.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' ')+'&rdquo;';const ws=$$('span',q);
  each(()=>{const r=q.getBoundingClientRect();if(r.bottom<-100||r.top>innerHeight+100)return;const p=cl((innerHeight*.86-r.top)/(innerHeight*.5+r.height));ws.forEach((w,i)=>w.style.opacity=.13+.87*cl(p*ws.length-i))})});

$$('[data-stack]').forEach(s=>{const rcs=$$('.rc',s);each(()=>rcs.forEach((c,i)=>{const nx=rcs[i+1];if(!nx)return;const d=nx.getBoundingClientRect().top-c.getBoundingClientRect().top,t=cl(1-d/c.offsetHeight);c.style.transform=`scale(${1-.05*t})`}))});

$$('[data-focus]').forEach(u=>{const lis=$$('li',u);each(()=>{const mid=innerHeight*.5;let best=null,bd=1e9;lis.forEach(li=>{const r=li.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-mid);if(d<bd){bd=d;best=li}});lis.forEach(li=>li.classList.toggle('on',li===best&&bd<innerHeight*.45))})});

/* STEPS: the screen holds and the services come one at a time, each held for a moment, with a bar and "2 of 5" so the reader always knows the pace.
   <section class="pin" data-steps style="--len:(60 x items + 60)"><div class="stage"><div class="steps"> .lead + ol.slides>li + .meter>(.of + .bar>i) */
$$('[data-steps]').forEach(w=>{const lis=$$('.slides>li',w),n=lis.length,of=$('.of',w),bar=$('.bar i',w);let cur=-1;
  const ol=$('.slides',w),fit=()=>{ol.style.height=Math.max(...lis.map(li=>li.scrollHeight))+'px'};fit();addEventListener('resize',fit);addEventListener('load',fit);document.fonts&&document.fonts.ready.then(fit);   // the bar sits right under the longest service
  scene(w,p=>{const x=cl(p*1.08-.04)*n;   // a short still moment before the first and after the last
    lis.forEach((li,i)=>{const a=i?ez(seg(x,i,i+.16)):1,b=i<n-1?ez(seg(x,i+.8,i+.97)):0,v=a*(1-b);   // the old one is fully gone before the next arrives: never two at once
      const o=Math.round(v*100)/100;if(li._o!==o){li._o=o;li.style.opacity=o;li.style.visibility=o?'visible':'hidden'}
      li.style.transform=`translate3d(0,${(1-a)*34-b*22}px,0)`});
    bar&&(bar.style.transform=`scaleX(${cl(x/n)})`);
    const k=Math.min(n-1,Math.max(0,Math.floor(x+.05)));if(k!==cur){cur=k;of&&(of.textContent=`${k+1} of ${n}`)}})});

$$('[data-composer]').forEach(c=>{const st={},bub=$('.bub',c),send=$('.send',c),area=$('[data-area]',c),tel=c.dataset.phone,nm=c.dataset.name,tpl=c.dataset.tpl||"Hi {name}, I have {a}{area} and I'm looking for {b}. Can you give me a quote?";
  const groups=$$('.chips',c);groups.forEach(g=>st[g.dataset.k]=($('[aria-pressed=true]',g)||{}).textContent||'');
  const write=()=>{const ar=area&&area.value.trim();const m=tpl.replace('{name}',nm).replace('{a}',st.a||'').replace('{b}',st.b||'').replace('{area}',ar?' in '+ar:'');bub.textContent=m;send.href='sms:'+tel+'?&body='+encodeURIComponent(m)};
  groups.forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',g).forEach(x=>x.setAttribute('aria-pressed',x===b));st[g.dataset.k]=b.textContent;write()}));
  area&&area.addEventListener('input',write);write()});

/* STEP SCROLL (opt-in: <html data-snap>). Each swipe or wheel flick moves exactly one step: the browser glides to the next resting point
   and stops there, so a scene is never left half-way and a hard flick cannot skip ahead. Resting points ("stops") per pinned scene:
   data-stops="0,.4,1" on the section, else worked out from the scene type. Ordinary sections snap at their top and scroll freely inside. */
if(document.documentElement.hasAttribute('data-snap')){const root=document.documentElement;root.classList.add('snap');
  const stopsOf=el=>{if(el.dataset.stops)return el.dataset.stops.split(',').map(Number);
    if(el.hasAttribute('data-tour')){const n=$$('.fr',el).length;return [...Array(n).keys()].map(i=>i/n).concat(1)}
    if(el.hasAttribute('data-steps')){const n=$$('.slides>li',el).length;return [0,...[...Array(n).keys()].slice(1).map(i=>((i+.48)/n+.04)/1.08),1]}
    if(el.hasAttribute('data-openup'))return [0,.6,1];
    if(el.hasAttribute('data-rail')){const n=$$('.card',el).length,k=Math.max(2,Math.ceil(n/2));return [...Array(k+1).keys()].map(i=>.04+.92*i/k)}
    const k=Math.max(1,Math.round(parseFloat(getComputedStyle(el).getPropertyValue('--len'))/100)-1);return [...Array(k+1).keys()].map(i=>i/k)};
  const pins=$$('.pin').map(el=>({el,stops:stopsOf(el),marks:[]}));
  /* each scene's resting points in px, plus in-between ones so no two are more than ~0.85 screen apart (a bigger gap makes a gentle
     swipe spring back and the page feels stuck). The scene's own bottom counts as the next point. Markers are reused, never removed:
     removing a marker the page is resting on makes the browser jump. */
  const place=()=>pins.forEach(o=>{const H=o.el.offsetHeight,h=H-innerHeight,G=innerHeight*.85,ys=o.stops.map(v=>Math.round(v*h)),all=[];
    ys.forEach((y,i)=>{all.push(y);const d=(i<ys.length-1?ys[i+1]:H)-y,k=Math.ceil(d/G);for(let j=1;j<k;j++)all.push(Math.round(y+d*j/k))});
    all.forEach((y,i)=>{let m=o.marks[i];if(!m){m=document.createElement('i');m.className='snapmark';o.el.appendChild(m);o.marks[i]=m}m.style.top=y+'px';m.style.display=''});
    o.marks.slice(all.length).forEach(m=>m.style.display='none')});
  place();addEventListener('resize',place);addEventListener('load',place);document.fonts&&document.fonts.ready.then(place);
  $$('main>section:not(.pin),body>section:not(.pin),footer').forEach(e=>e.classList.add('snapsec'));}

const dock=$('.dock'),topb=$('.top'),still=matchMedia('(prefers-reduced-motion:reduce)').matches||!matchMedia('(hover:hover) and (pointer:fine)').matches;   // touch screens already scroll smoothly: follow the finger exactly, ease only a mouse wheel
let last=-1,sm=scrollY,run=false,pt=0,drawn=-1;
function chrome(){const y=scrollY;if(y===last)return;if(topb&&last>=0)topb.classList.toggle('hide',y>innerHeight*1.2&&y>last);last=y;dock&&dock.classList.toggle('on',y>innerHeight*.6);topb&&topb.classList.toggle('ink',y>innerHeight*(+(topb.dataset.ink||.5)))}
function frame(t){const y=scrollY,dt=pt?Math.min(.05,(t-pt)/1000):.016;pt=t;chrome();
  sm+=(y-sm)*(still?1:1-Math.exp(-dt*8));if(Math.abs(y-sm)<.4)sm=y;lag=y-sm;
  if(sm!==drawn){drawn=sm;scenes.forEach(f=>f())}
  if(sm!==y)requestAnimationFrame(frame);else{run=false;pt=0}}
const kick=()=>{if(!run){run=true;requestAnimationFrame(frame)}};
const hard=()=>{sm=scrollY;lag=0;drawn=-1;last=-1;kick()};
addEventListener('scroll',kick,{passive:true});
addEventListener('resize',hard);addEventListener('load',hard);hard();
const vids=$$('video');vids.forEach(v=>{v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('muted','');v.setAttribute('playsinline','')});
const onScreen=v=>{const r=v.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight};
const wake=()=>vids.forEach(v=>{if(v.paused&&onScreen(v)){const q=v.play();q&&q.catch(()=>{})}});
['touchstart','touchend','pointerdown','click','scroll'].forEach(e=>addEventListener(e,wake,{passive:true}));addEventListener('load',wake);document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{const v=e.target;if(e.isIntersecting){const q=v.play();q&&q.catch(()=>{})}else v.pause()}),{rootMargin:'120px'});$$('video').forEach(v=>io.observe(v))}   // a clip only plays while it is on screen
return {$,$$,cl,seg,ez,mix,line,scene,each,crop,refresh:hard};
})();
