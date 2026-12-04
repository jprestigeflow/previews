/* JPF film kit (Dec 3 2026). One scroll listener drives every scene. No libraries.
   A site adds its own opening with:  Film.scene(sectionEl, (p, wide) => { ...set styles from p (0..1)... })
   Helpers: Film.cl, Film.seg(p,a,b), Film.ez, Film.mix, Film.line(el,p,in0,in1,out0,out1,fromSvh) */
window.Film=(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),seg=(p,a,b)=>cl((p-a)/(b-a)),ez=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const wideQ=matchMedia('(min-aspect-ratio:3/4)');
const prog=el=>{const r=el.getBoundingClientRect();return cl(-r.top/Math.max(1,r.height-innerHeight))};
const near=el=>{const r=el.getBoundingClientRect();return r.bottom>-250&&r.top<innerHeight+250};
const scenes=[];
const scene=(el,fn)=>{if(el)scenes.push(()=>{if(near(el))fn(prog(el),wideQ.matches)})};
const each=fn=>scenes.push(fn);
const line=(el,p,a,b,c,d,from=18)=>{const i=ez(seg(p,a,b)),o=ez(seg(p,c,d));el.style.opacity=i*(1-o);el.style.transform=`translate3d(0,${mix(from,0,i)-o*9}svh,0)`};

$$('[data-tour]').forEach(t=>{const frs=$$('.fr',t),caps=$$('.c',t),ticks=$$('.ticks i',t);let cur=0;
  scene(t,p=>{const n=frs.length,x=p*n;
    frs.forEach((f,i)=>{const l=x-i,r=i?ez(seg(l,-.4,0)):1;f.style.clipPath=`inset(${(1-r)*100}% 0 0 0)`;f.firstElementChild.style.transform=`scale(${mix(1.16,1,cl((l+.4)/1.4))})`});
    const k=Math.min(n-1,Math.floor(x));if(k!==cur){caps[cur]&&caps[cur].classList.remove('on');caps[k]&&caps[k].classList.add('on');cur=k}
    ticks.forEach((tk,i)=>tk.style.setProperty('--f',cl(x-i)))})});

$$('[data-rail]').forEach(r=>{const tr=$('.track',r),bar=$('.railbar',r),imgs=$$('.card img',r);
  scene(r,p=>{const max=Math.max(0,tr.scrollWidth-innerWidth),e=ez(seg(p,.04,.96));tr.style.transform=`translate3d(${-max*e}px,0,0)`;bar&&bar.style.setProperty('--f',e);
    imgs.forEach(im=>{const b=im.parentElement.getBoundingClientRect();const k=cl((b.left+b.width/2)/innerWidth,-.5,1.5)-.5;im.style.transform=`translate3d(${k*-9}%,0,0)`})})});

$$('[data-openup]').forEach(w=>{const vid=$('.vid',w),vt=$('.vtxt',w),m=$('video,img',vid);
  scene(w,(p,wide)=>{const a=ez(seg(p,0,.55)),v0=wide?16:33,v1=wide?0:(+w.dataset.band||21);
    vid.style.clipPath=`inset(${mix(v0,v1,a)}% ${mix(9,0,a)}% ${mix(v0,v1,a)}% ${mix(9,0,a)}% round ${mix(28,0,a)}px)`;m.style.transform=`scale(${mix(1.2,1,a)})`;
    if(vt){const t=ez(seg(p,.25,.7));vt.style.opacity=t;vt.style.transform=`translate3d(0,${mix(40,0,t)}px,0)`}})});

$$('[data-words]').forEach(q=>{q.innerHTML='&ldquo;'+q.textContent.trim().split(/\s+/).map(w=>`<span>${w}</span>`).join(' ')+'&rdquo;';const ws=$$('span',q);
  each(()=>{const r=q.getBoundingClientRect();if(r.bottom<-100||r.top>innerHeight+100)return;const p=cl((innerHeight*.86-r.top)/(innerHeight*.5+r.height));ws.forEach((w,i)=>w.style.opacity=.13+.87*cl(p*ws.length-i))})});

$$('[data-stack]').forEach(s=>{const rcs=$$('.rc',s);each(()=>rcs.forEach((c,i)=>{const nx=rcs[i+1];if(!nx)return;const d=nx.getBoundingClientRect().top-c.getBoundingClientRect().top,t=cl(1-d/c.offsetHeight);c.style.transform=`scale(${1-.05*t})`;c.style.filter=`brightness(${1-.07*t})`}))});

$$('[data-focus]').forEach(u=>{const lis=$$('li',u);each(()=>{const mid=innerHeight*.5;let best=null,bd=1e9;lis.forEach(li=>{const r=li.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-mid);if(d<bd){bd=d;best=li}});lis.forEach(li=>li.classList.toggle('on',li===best&&bd<innerHeight*.45))})});

$$('[data-composer]').forEach(c=>{const st={},bub=$('.bub',c),send=$('.send',c),area=$('[data-area]',c),tel=c.dataset.phone,nm=c.dataset.name,tpl=c.dataset.tpl||"Hi {name}, I have {a}{area} and I'm looking for {b}. Can you give me a quote?";
  const groups=$$('.chips',c);groups.forEach(g=>st[g.dataset.k]=($('[aria-pressed=true]',g)||{}).textContent||'');
  const write=()=>{const ar=area&&area.value.trim();const m=tpl.replace('{name}',nm).replace('{a}',st.a||'').replace('{b}',st.b||'').replace('{area}',ar?' in '+ar:'');bub.textContent=m;send.href='sms:'+tel+'?&body='+encodeURIComponent(m)};
  groups.forEach(g=>g.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$$('button',g).forEach(x=>x.setAttribute('aria-pressed',x===b));st[g.dataset.k]=b.textContent;write()}));
  area&&area.addEventListener('input',write);write()});

const dock=$('.dock'),topb=$('.top');let last=-1,tick=false;
function frame(){tick=false;const y=scrollY;if(y===last)return;if(topb&&last>=0)topb.classList.toggle('hide',y>innerHeight*1.2&&y>last);last=y;scenes.forEach(f=>f());dock&&dock.classList.toggle('on',y>innerHeight*.6)}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',()=>{last=-1;frame()});
addEventListener('load',()=>{last=-1;frame()});
requestAnimationFrame(()=>{last=-1;frame()});
return {$,$$,cl,seg,ez,mix,line,scene,each,refresh(){last=-1;frame()}};
})();
