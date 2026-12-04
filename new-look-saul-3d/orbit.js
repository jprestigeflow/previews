// JPF film kit, ORBIT opening (Dec 3 2026): the owner's own subject (a cut-out car, van, floor sample) floats in a dark studio
// while chrome ribbons orbit it in real 3D. Same technique as the JPF site logo. Needs three.module.min.js beside it.
// usage (module script):  import { orbit } from './orbit.js';
//   const o = orbit(stageEl, { src:'img/car-crop.webp', ar: 670/452, accent:'#cf1f2e', glow:'#cf1f2e' });   o.set(p)  // p = scroll progress 0..1
import * as THREE from './three.module.min.js';
export function orbit(stage, opt) {
  const mobile = matchMedia('(max-width: 860px)').matches;
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:2;opacity:0;transition:opacity 1.2s;pointer-events:none';
  stage.appendChild(canvas);
  let renderer; try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { canvas.remove(); stage.classList.add('no-gl'); return { set() {} }; }
  let DPR = Math.min(devicePixelRatio || 1, mobile ? 2.5 : 2); renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(0, 0, 10);
  const accent = new THREE.Color(opt.accent || '#2f6bff');
  // studio the chrome can reflect: white softboxes plus strips in the business's own accent colour
  (() => { const s = new THREE.Scene();
    s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: 0x050506, side: THREE.BackSide })));
    const panel = (c, pw, w, h, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(pw), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m); };
    panel(0xffffff, 9, 14, 5, [0, 12, 3]); panel(0xffffff, 5, 4, 12, [-12, 2, 4]); panel(0xfff3e8, 4, 3, 10, [12, -1, 6]);
    panel(accent, 14, 10, 2.2, [0, -11, 2]); panel(accent, 9, 2, 9, [9, 4, -10]); panel(accent, 6, 8, 1.2, [-8, -4, -12]); panel(0xffffff, 5, 6, 6, [0, 2, 14]);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, 0.02).texture; pm.dispose(); })();
  function ribbon(f, a, b, swell, turns, seg, rad) {
    const pts = []; for (let i = 0; i < 96; i++) pts.push(f(i / 96 * Math.PI * 2));
    const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal'), fr = curve.computeFrenetFrames(seg, true);
    const pos = new Float32Array(seg * rad * 3), idx = [], P = new THREE.Vector3();
    for (let i = 0; i < seg; i++) { const u = i / seg; curve.getPointAt(u, P); const N = fr.normals[i], B = fr.binormals[i];
      const w = a * (0.42 + 0.58 * (Math.sin(u * Math.PI * 2 * swell) * 0.5 + 0.5)), th = b * (0.7 + 0.3 * Math.cos(u * Math.PI * 2 * swell)), ph = u * Math.PI * turns, cp = Math.cos(ph), sp = Math.sin(ph);
      for (let j = 0; j < rad; j++) { const v = j / rad * Math.PI * 2, c = Math.cos(v) * w, s = Math.sin(v) * th, n = c * cp - s * sp, bb = c * sp + s * cp, o = (i * rad + j) * 3;
        pos[o] = P.x + N.x * n + B.x * bb; pos[o + 1] = P.y + N.y * n + B.y * bb; pos[o + 2] = P.z + N.z * n + B.z * bb; } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const i2 = (i + 1) % seg, j2 = (j + 1) % rad, p = i * rad + j, q = i2 * rad + j, r = i2 * rad + j2, t = i * rad + j2; idx.push(p, q, t, q, r, t); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const chrome = new THREE.MeshStandardMaterial({ color: 0xe9edf2, metalness: 1, roughness: 0.06, envMapIntensity: 1.3 });
  const tint = new THREE.MeshStandardMaterial({ color: accent, metalness: 1, roughness: 0.16, envMapIntensity: 1.5 });
  const seg = mobile ? 200 : 320, rad = mobile ? 12 : 18;
  const loop = (R, e, h, ph) => t => new THREE.Vector3(R * Math.cos(t), h * Math.sin(2 * t + ph), R * e * Math.sin(t));
  const sculpt = new THREE.Group(), spin = new THREE.Group(), rings = new THREE.Group(); sculpt.add(spin); spin.add(rings); scene.add(sculpt);
  const RIB = [
    { f: loop(2.55, 0.80, 0.34, 0.0), a: 0.30, b: 0.055, swell: 2, turns: 2, mat: chrome, tilt: [1.16, 0, 0.16], speed: 0.16 },
    { f: loop(2.20, 0.86, 0.26, 1.3), a: 0.20, b: 0.050, swell: 3, turns: 4, mat: tint, tilt: [1.30, 0, -0.42], speed: -0.22 },
    { f: loop(2.95, 0.74, 0.18, 2.4), a: 0.12, b: 0.040, swell: 1, turns: 2, mat: chrome, tilt: [1.02, 0, 0.50], speed: 0.11 },
  ].map(r => { const hold = new THREE.Group(); hold.rotation.set(...r.tilt); const mesh = new THREE.Mesh(ribbon(r.f, r.a, r.b, r.swell, r.turns, seg, rad), r.mat); hold.add(mesh); rings.add(hold); return { mesh, speed: r.speed }; });
  const carMat = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: 0.02, toneMapped: false, opacity: 0 });
  const car = new THREE.Mesh(new THREE.PlaneGeometry(1, 1 / opt.ar), carMat); spin.add(car);
  let ready = false; new THREE.TextureLoader().load(opt.src, tx => { tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; carMat.map = tx; carMat.needsUpdate = true; ready = true; canvas.style.opacity = 1; });
  const disc = (rgb, a) => { const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), d = im.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const r = Math.min(1, Math.hypot(i - S / 2 + .5, j - S / 2 + .5) / (S / 2)), k = 1 - r * r * (3 - 2 * r), o = (j * S + i) * 4; d[o] = rgb[0]; d[o + 1] = rgb[1]; d[o + 2] = rgb[2]; d[o + 3] = Math.max(0, Math.min(255, k * k * a + (Math.random() - .5) * 1.6)); }
    x.putImageData(im, 0, 0); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false, toneMapped: false }); };
  const g = new THREE.Color(opt.glow || opt.accent || '#2f6bff');
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(11, 11), disc([g.r * 255 | 0, g.g * 255 | 0, g.b * 255 | 0], opt.glowAlpha || 110)); glow.position.z = -2; glow.renderOrder = -2; sculpt.add(glow);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), disc([235, 238, 245], 70)); halo.position.z = -1; halo.renderOrder = -1; sculpt.add(halo);   // pale light right behind the subject so a dark car still reads
  const N = mobile ? 140 : 260, pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const r = 2.2 + Math.random() * 2.6, th = Math.random() * Math.PI * 2, ph = (Math.random() - .5) * 2.2; pp[i * 3] = Math.cos(th) * r; pp[i * 3 + 1] = Math.sin(ph) * 1.9; pp[i * 3 + 2] = Math.sin(th) * r * .8; }
  const dc = document.createElement('canvas'); dc.width = dc.height = 64; const dx = dc.getContext('2d'), dg = dx.createRadialGradient(32, 32, 0, 32, 32, 32); dg.addColorStop(0, 'rgba(255,255,255,1)'); dg.addColorStop(.3, 'rgba(255,255,255,.6)'); dg.addColorStop(1, 'rgba(255,255,255,0)'); dx.fillStyle = dg; dx.fillRect(0, 0, 64, 64);
  const dgeo = new THREE.BufferGeometry(); dgeo.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const dust = new THREE.Points(dgeo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dc), size: .07, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending })); rings.add(dust);

  let W = 0, H = 0, visW = 0, visH = 0, carW = 1;
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (w === W && Math.abs(h - H) < 160) return; W = w; H = h; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    visH = 2 * Math.tan(cam.fov * Math.PI / 360) * cam.position.z; visW = visH * cam.aspect; carW = Math.min(visW * (opt.fillW || .9), visH * (opt.fillH || .5) * opt.ar); car.scale.setScalar(carW); rings.scale.setScalar(carW / (opt.ringFit || 3.3)); glow.scale.setScalar(carW / 3.3); halo.scale.setScalar(carW / 3.3); }
  size(); addEventListener('resize', size);
  let px = 0, py = 0; if (matchMedia('(hover:hover) and (pointer:fine)').matches) addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  let P = 0, pv = 0, last = 0, ry = 0, rx = 0, boost = 0, n = 0, acc = 0, slow = 0; const ease = (r, dt) => 1 - Math.exp(-r * dt), mix = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { const x = Math.max(0, Math.min(1, (v - a) / (b - a))); return x * x * (3 - 2 * x); };
  function frame(ms) { requestAnimationFrame(frame); const r = stage.getBoundingClientRect(); if (document.hidden || !W || r.bottom < -40 || r.top > innerHeight + 40) { last = 0; return; }
    const t = ms * .001, dt = last ? Math.min(.05, t - last) : .016; last = t;
    if (ready) { acc += dt; n++; if (n === 90) { if (acc / n > .034 && slow++ === 0) { renderer.setPixelRatio(Math.min(DPR, mobile ? 1.75 : 1.25)); W = 0; size(); } acc = 0; n = 0; } }
    boost += (Math.min(6, Math.abs(P - pv) / Math.max(dt, .001) * 3) - boost) * ease(4, dt); pv = P;   // ribbons speed up while you scroll
    const k = ease(3.2, dt), out = sm(.8, 1, P);
    ry += ((px * .6 + Math.sin(t * .35) * .12 + mix(-.42, .42, P)) - ry) * k; rx += ((py * .3 + Math.cos(t * .3) * .05) - rx) * k;
    spin.rotation.set(rx, ry, 0); car.rotation.y = -ry * .55;   // the photo turns less than the ribbons, so it never goes edge-on
    for (const rb of RIB) rb.mesh.rotation.y += rb.speed * dt * (1 + boost);
    dust.rotation.y = t * .05; car.position.y = Math.sin(t * .9) * .03 * carW;
    sculpt.position.y = mix(opt.y0 ?? -.02, opt.y1 ?? -.02, sm(0, .25, P)) * visH + out * visH * .16; sculpt.scale.setScalar(mix(.9, 1.06, sm(0, .3, P)) * mix(1, .8, out));
    carMat.opacity = ready ? 1 : 0; car.visible = ready; renderer.render(scene, cam); }
  requestAnimationFrame(frame);
  return { set(p) { P = p; } };
}
