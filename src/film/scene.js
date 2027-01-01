// SHONOWEAR home film: one rail of swing tags that re-forms as you scroll and ends as a head-to-toe outfit.
// Scroll drives everything (eased); the pointer leans the camera and lifts the tag under it.
import * as THREE from 'three';

const CLOTH_VERT = `uniform float uTime, uWave, uSeed; varying vec2 vUv; varying float vShade;
void main(){
  vUv = uv; vec3 p = position;
  float a = (1.0 - uv.y);                        // the top edge hangs from the hole, the hem swings
  float w = sin(uv.x * 5.0 + uTime * 2.2 + uSeed) + 0.5 * sin(uv.y * 7.0 - uTime * 1.7 + uSeed);
  p.z += w * uWave * (0.25 + a);
  vShade = w * uWave;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;
const TAG_FRAG = `uniform sampler2D uMap; uniform float uHas, uHot, uFade; varying vec2 vUv; varying float vShade;
void main(){
  vec2 u = vUv;
  if (u.y > 0.86 && abs(u.x - 0.5) > 0.24 + (1.0 - u.y) * 1.9) discard;     // cut tag corners
  if (length((u - vec2(0.5, 0.93)) * vec2(1.0, 1.33)) < 0.035) discard;     // punched hole
  vec2 pu = (u - vec2(0.06, 0.04)) / vec2(0.88, 0.82);
  vec3 col = vec3(0.949, 0.937, 0.902);
  if (pu.x > 0.0 && pu.x < 1.0 && pu.y > 0.0 && pu.y < 1.0) col = uHas > 0.5 ? texture2D(uMap, pu).rgb : vec3(0.15, 0.13, 0.11);
  col *= 1.0 + vShade * 1.6;
  col = mix(col, vec3(0.91, 0.08, 0.23), uHot * 0.12) + uHot * 0.08;
  gl_FragColor = vec4(mix(vec3(0.07, 0.063, 0.052), col, uFade), 1.0);
  #include <colorspace_fragment>
}`;
const BACK_FRAG = `varying vec2 vUv; uniform float uTime, uP; uniform vec2 uMouse;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v=0.0,a=0.5; for(int i=0;i<4;i++){ v+=a*noise(p); p*=2.02; a*=0.5; } return v; }
void main(){
  vec2 uv = vUv * vec2(1.8, 1.0); vec2 m = (uMouse) * 0.3; float t = uTime * 0.05 + uP * 1.5;
  vec2 q = vec2(fbm(uv*1.4+t+m), fbm(uv*1.4-t+3.1-m));
  float f = fbm(uv*1.8+2.4*q+t);
  float fold = 1.0 - smoothstep(0.0, 0.16, abs(fract(f*6.0)-0.5));
  vec3 col = mix(vec3(0.07,0.063,0.052), vec3(0.91,0.082,0.227), smoothstep(0.4,0.95,f)*0.4);
  col += vec3(0.91,0.082,0.227) * fold * 0.07;
  col *= 0.45 + 0.55 * smoothstep(1.1, 0.2, length(vUv-0.5)*1.4);
  gl_FragColor = vec4(col, 1.0);
}`;

const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

/** items: [{ image, href }] — the first three become the final outfit (top, bottom, shoes). */
export function createFilm(host, { items, getProgress, onFrame, onOpen, onLost }) {
  const small = window.innerWidth < 820;
  const renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75));
  const canvas = renderer.domElement;
  Object.assign(canvas.style, { width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' });
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
  const uniforms = { uTime: { value: 0 }, uP: { value: 0 }, uMouse: { value: new THREE.Vector2() } };

  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms, depthWrite: false, depthTest: false, fragmentShader: BACK_FRAG,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
  }));
  back.renderOrder = -1; back.frustumCulled = false; scene.add(back);

  // loose threads / dust for depth
  const N = small ? 260 : 700;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) pos.set([(Math.random() - 0.5) * 30, (Math.random() - 0.5) * 18, -Math.random() * 30 + 6], i * 3);
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xff8095, size: 0.05, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(dust);

  const loader = new THREE.TextureLoader();
  const COUNT = Math.max(items.length, small ? 14 : 30);
  const geo = new THREE.PlaneGeometry(1.5, 2, 14, 18);
  const textures = items.map((it) => {
    const holder = { has: { value: 0 }, map: { value: null } };
    loader.load(it.image, (t) => { t.colorSpace = THREE.SRGBColorSpace; holder.map.value = t; holder.has.value = 1; });
    return holder;
  });
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const t = textures[i % items.length];
    const m = new THREE.ShaderMaterial({
      vertexShader: CLOTH_VERT, fragmentShader: TAG_FRAG, side: THREE.DoubleSide,
      uniforms: { uTime: uniforms.uTime, uWave: { value: 0.04 }, uSeed: { value: i * 1.7 }, uMap: t.map, uHas: t.has, uHot: { value: 0 }, uFade: { value: 1 } },
    });
    const mesh = new THREE.Mesh(geo, m);
    mesh.userData = { href: items[i % items.length].href, i, r: ((i * 0.618034) % 1), s: ((i * 0.414214) % 1) };
    scene.add(mesh);
    return mesh;
  });

  // Formations: each writes [x, y, z, rotY, rotZ, scale, fade] for card i. `k` is progress inside the chapter.
  let wide = true;
  const F = [
    // 0 · a loose cloud beside the headline
    (c, t) => { const { i, r, s } = c.userData; const a = i * 2.4 + t * 0.06, rad = 1.2 + r * 5;
      return [(wide ? 4.2 : 0) + Math.cos(a) * rad, (wide ? 0 : 7.6) + Math.sin(a) * rad * (wide ? 0.65 : 0.4), -2 - s * 9, Math.sin(a) * 0.5, (r - 0.5) * 0.35, 0.95, wide ? 1 : 0.55]; },
    // 1 · down the aisle between two rails
    (c, t, k) => { const { i } = c.userData; const side = i % 2 ? 1 : -1, z = ((Math.floor(i / 2) * 2.1 + k * 26) % 32) - 25;
      return [side * (wide ? 3.4 : 2.1) + (wide ? 2.6 : 0), (i % 4 < 2 ? 1.25 : -1.25) + (wide ? 0 : 2), z, -side * 1.15, 0, 1.05, smooth((z + 25) / 8)]; },
    // 2 · a wall that ripples
    (c, t) => { const { i } = c.userData; const cols = wide ? 6 : 4, x = (i % cols) - (cols - 1) / 2, y = Math.floor(i / cols) - (Math.ceil(COUNT / cols) - 1) / 2;
      const wave = Math.sin(x * 0.7 + t * 1.6) + Math.cos(y * 1.1 + t * 1.2);
      return [x * 1.7 + (wide ? 5.4 : 0), -y * 2.25 + (wide ? 0 : 3.6), (wide ? -7 : -11) + wave * 0.7, Math.sin(x * 0.7 + t * 1.6) * 0.35, 0, 1, wide ? 0.9 : 0.6]; },
    // 3 · a turning carousel
    (c, t, k) => { const { i } = c.userData; const a = (i / COUNT) * Math.PI * 4 + k * 2.6 + t * 0.08, R = wide ? 5.5 : 3.2;
      return [Math.sin(a) * R + (wide ? 4.8 : 0), ((i / COUNT) - 0.5) * 7 + (wide ? 0 : 3), Math.cos(a) * R - 9, a, 0, 1.1, 0.35 + 0.65 * clamp(Math.cos(a) + 0.6)]; },
    // 4 · three pieces come together as one outfit, the rest step back
    (c, t) => { const { i, r } = c.userData;
      if (i < 3) return [(wide ? 2.9 : 0) + [0.06, -0.06, 0.06][i], (wide ? 0 : 2.4) + [2.4, 0, -2.4][i] * (wide ? 1 : 0.72), [0.3, 0.2, 0.1][i], Math.sin(t * 0.7 + i) * 0.22, [0.03, -0.025, 0.02][i], wide ? 1.28 : 0.85, 1];
      const a = (i / COUNT) * Math.PI * 2 + t * 0.07;
      return [Math.cos(a) * (9 + r * 3) + 2, Math.sin(a) * (5.5 + r * 2), -12, 0, a * 0.1, 0.9, 0.3]; },
  ];
  const STOPS = [0, 0.24, 0.47, 0.69, 0.9]; // progress at which each formation is fully shown

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(9, 9), mouse = new THREE.Vector2();
  let hot = null, px = 0, py = 0;
  const point = (e) => {
    const b = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };
  const out = () => { ndc.set(9, 9); };
  const down = (e) => { px = e.clientX; py = e.clientY; };
  const up = (e) => {
    const tap = Math.hypot(e.clientX - px, e.clientY - py) <= 8;
    if (!tap) { if (e.pointerType === 'touch') out(); return; }
    point(e); ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cards)[0];
    if (e.pointerType === 'touch') out(); // a finger leaves no hover behind
    if (hit && hit.object.material.uniforms.uFade.value > 0.6) onOpen(hit.object.userData.href);
  };
  window.addEventListener('pointermove', point, { passive: true });
  canvas.addEventListener('pointerleave', out);
  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', out);

  const resize = () => {
    const w = host.clientWidth || 1, h = host.clientHeight || 1;
    renderer.setSize(w, h, false); camera.aspect = w / h; wide = w / h > 1.05;
    camera.fov = wide ? 45 : 62; camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize); ro.observe(host);

  let raf = 0, visible = true, p = getProgress(), last = performance.now(), t = 0, boost = 0;
  const q = new THREE.Vector3();
  const frame = (now) => {
    raf = 0;
    if (!visible || document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    const goal = getProgress(), before = p;
    p += (goal - p) * Math.min(1, dt * 7);
    boost += (Math.min(0.16, Math.abs(p - before) * 12) - boost) * 0.1; // scrolling stirs the cloth
    uniforms.uTime.value = t; uniforms.uP.value = p; uniforms.uMouse.value.lerp(mouse, 0.04);

    let a = 0; while (a < STOPS.length - 2 && p > STOPS[a + 1]) a++;
    const mix = smooth(((p - STOPS[a]) / (STOPS[a + 1] - STOPS[a]) - 0.3) / 0.7);
    const local = (n) => clamp((p - STOPS[n] + 0.2) / 0.45);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(cards)[0]?.object;
    hot = hit && hit.material.uniforms.uFade.value > 0.6 ? hit : null;
    canvas.style.cursor = hot ? 'pointer' : '';
    for (const c of cards) {
      const A = F[a](c, t, local(a)), B = F[a + 1](c, t, local(a + 1));
      const v = A.map((x, i) => x + (B[i] - x) * mix);
      const u = c.material.uniforms, h = (u.uHot.value += ((c === hot ? 1 : 0) - u.uHot.value) * 0.15);
      // an arc while changing formation, so tags swirl past each other instead of sliding through
      const arc = Math.sin(mix * Math.PI);
      q.set(v[0] + arc * (c.userData.r - 0.5) * 3, v[1] + arc * (c.userData.s - 0.5) * 3, v[2] + arc * c.userData.r * 3 + h * 0.8);
      c.position.lerp(q, 0.18);
      c.rotation.set(0, v[3] + arc * c.userData.s * 1.5, v[4] + Math.sin(t * 1.1 + c.userData.i) * 0.025);
      c.scale.setScalar(v[5] * (1 + h * 0.08));
      u.uFade.value = v[6];
      u.uWave.value = 0.035 + boost + h * 0.03;
    }
    camera.position.set(mouse.x * 0.7, mouse.y * 0.45, 10);
    camera.lookAt(mouse.x * 0.15, 0, -4);
    dust.rotation.y = mouse.x * 0.05; dust.position.z = (p * 24) % 8;
    renderer.render(scene, camera);
    onFrame(p);
    raf = requestAnimationFrame(frame);
  };
  const start = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }); io.observe(host);
  document.addEventListener('visibilitychange', start);
  const lost = (e) => { e.preventDefault(); onLost(); };
  canvas.addEventListener('webglcontextlost', lost);
  for (const c of cards) c.position.fromArray(F[0](c, 0, 0));
  start();

  return () => {
    cancelAnimationFrame(raf); visible = false;
    io.disconnect(); ro.disconnect();
    document.removeEventListener('visibilitychange', start);
    window.removeEventListener('pointermove', point);
    canvas.removeEventListener('webglcontextlost', lost);
    cards.forEach((c) => c.material.dispose()); textures.forEach((x) => x.map.value?.dispose());
    geo.dispose(); dustGeo.dispose(); dust.material.dispose(); back.geometry.dispose(); back.material.dispose();
    renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
  };
}
