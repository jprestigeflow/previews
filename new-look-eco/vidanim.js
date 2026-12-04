/* vidanim.js: a moving backup for background videos.
   Some phones refuse to start any video until the visitor touches the page (iPhone Low Power Mode, some in-app browsers).
   Images still animate there. For every <video data-anim="x.webp" [data-anim-tall="y.webp"]>, if the video is on screen
   but not actually playing ~1 s later (or play() is refused), an animated WebP copy is laid exactly over it. As soon as
   the real video is playing (for example after the first tap), the copy fades out. The copy is only downloaded when needed.
   Make the WebP with _admin/engine/mkanim.sh. */
(function () {
  var vids = [].slice.call(document.querySelectorAll('video[data-anim]'));
  if (!vids.length) return;
  vids.forEach(function (v) {
    var img = null, ok = false, timer = 0;
    function playing() { return !v.paused && v.currentTime > 0.05; }
    function src() { var t = v.getAttribute('data-anim-tall'); return t && matchMedia('(max-width:719px)').matches ? t : v.getAttribute('data-anim'); }
    function place() {
      if (!img) return;
      var cs = getComputedStyle(v);
      img.style.left = v.offsetLeft + 'px'; img.style.top = v.offsetTop + 'px';
      img.style.width = v.offsetWidth + 'px'; img.style.height = v.offsetHeight + 'px';
      img.style.transform = cs.transform === 'none' ? '' : cs.transform;
      img.style.opacity = cs.opacity;
    }
    function show() {
      if (ok || img || playing()) return;
      var cs = getComputedStyle(v);
      img = document.createElement('img');
      img.alt = ''; img.setAttribute('aria-hidden', 'true'); img.decoding = 'async'; img.className = 'vanim';
      img.style.cssText = 'position:absolute;pointer-events:none;margin:0;max-width:none;object-fit:' + cs.objectFit +
        ';object-position:' + cs.objectPosition + ';border-radius:' + cs.borderRadius + ';transform-origin:' + cs.transformOrigin +
        (cs.zIndex !== 'auto' ? ';z-index:' + cs.zIndex : '');
      img.onerror = function () { if (img) { img.remove(); img = null; ok = true; } };   // never show a broken-image icon
      img.src = src();
      v.parentNode.insertBefore(img, v.nextSibling);
      place();
    }
    function gone() {
      if (!playing()) return;
      ok = true;
      if (img) { var i = img; img = null; i.style.transition = 'opacity .5s'; i.style.opacity = '0'; setTimeout(function () { i.remove(); }, 600); }
    }
    function check() {
      clearTimeout(timer);
      // Only a real block shows the backup: play() refused (NotAllowedError), or the video has data but still sits paused.
      // A slow first load is NOT a block: the full-quality video is worth the wait, so nothing is swapped in while it loads.
      try { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') show(); }); } catch (e) { show(); }
      var t0 = Date.now();
      (function poll() {
        timer = setTimeout(function () {
          if (ok || playing()) return;
          if (v.readyState >= 3 && Date.now() - t0 > 1200) { show(); return; }
          if (Date.now() - t0 < 10000) poll();
        }, 400);
      })();
    }
    v.addEventListener('timeupdate', gone);
    v.addEventListener('playing', function () { setTimeout(gone, 120); });
    addEventListener('resize', place);
    addEventListener('scroll', function () { if (img) place(); }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { if (es[0].isIntersecting && !ok) check(); }, { threshold: 0.15 }).observe(v);
    } else check();
  });
})();
