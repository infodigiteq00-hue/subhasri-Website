/* ═══════════════════════════════════════════════════════════
   Subhasri — the scroll story, in one WebGL scene.

     1. the real logo (a textured surface) bends inwards until its
        ends meet: a band around a sphere
     2. a realistic Earth grows out from that band
        (NASA Blue Marble land, shaded ocean, sun glint, clouds, atmosphere)
     3. it spins once, sets to the horizon (top quarter showing) for the
        "House of premium quality pigments" statement, rises back to the
        centre, then glides to its place above the blue heap
     4. the oceans break into grains that pour into a blue pigment heap
     5. the continents break into grains that pour into a green heap

   The story only plays forward: a heap, once formed, stays formed when
   you scroll back up. It resets when you return to the welcome.
   ═══════════════════════════════════════════════════════════ */
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (v, a, b) => clamp((v - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a + (b - a) * t;

const canvas = document.getElementById('stage');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const N = matchMedia('(max-width: 760px)').matches ? 5200 : 9000;
const PIG_WATER = [0.094, 0.145, 0.565]; // blue pigment heap: Subhasri CPC (#18258f)
const PIG_LAND = [0.035, 0.51, 0.325];   // green pigment heap: Subhasri Pigment Green 36 (#098253)
const FACING_LON = 70;                  // longitude facing the viewer at rest (India)
// SphereGeometry puts u = 0 at -x; turn it so FACING_LON faces the camera (+z)
const BASE_ROT = Math.PI / 2 - (FACING_LON + 180) * Math.PI / 180;

let renderer;
try {
  // sharp screens don't need MSAA; it only costs fill rate there
  renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 1.5, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  document.documentElement.classList.add('no-webgl');
}

const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
function pixels(img, w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0, w, h);
  return g.getImageData(0, 0, w, h).data;
}

/* ── grains: a point on the globe, its real colour, ocean/land, a heap point ── */
function buildGrains(maskImg, dayImg) {
  const W = 1024, H = 512;
  const mask = pixels(maskImg, W, H), day = pixels(dayImg, W, H);
  const sphere = new Float32Array(N * 3), col = new Float32Array(N * 3), pig = new Float32Array(N * 3);
  const type = new Float32Array(N), pile = new Float32Array(N * 3), rand = new Float32Array(N * 4);
  const ga = Math.PI * (3 - Math.sqrt(5));
  let water = 0;
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * ga;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    sphere.set([x, y, z], i * 3);
    // same mapping as THREE.SphereGeometry's UVs, so grains sit on their own patch of texture
    let phi = Math.atan2(z, -x); if (phi < 0) phi += TAU;
    const px = Math.min(W - 1, Math.floor(phi / TAU * W)), py = Math.min(H - 1, Math.floor(Math.acos(y) / Math.PI * H));
    const k = (py * W + px) * 4;
    const land = mask[k] > 127;
    type[i] = land ? 1 : 0;
    if (!land) water++;
    col.set([day[k] / 255, day[k + 1] / 255, day[k + 2] / 255], i * 3);
    const base = land ? PIG_LAND : PIG_WATER, v = 0.82 + Math.random() * 0.36;   // powder: grains vary in tone
    pig.set([base[0] * v, base[1] * v, base[2] * v], i * 3);
    const pr = Math.sqrt(Math.random()), pa = Math.random() * TAU;
    pile.set([Math.cos(pa) * pr, Math.pow(1 - pr, 1.25) * (1 - Math.pow(Math.random(), 4)), Math.sin(pa) * pr], i * 3);
    rand.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4);
  }
  return { sphere, col, pig, type, pile, rand, water };
}

/* ── shaders ───────────────────────────────────────────── */
const LIB = /* glsl */`
  const float TAU = 6.2831853;
  const vec3 SUN = vec3(-0.52, 0.42, 0.74);
  mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0., -s, 0., 1., 0., s, 0., c); }
  float globeLit(vec3 n) { return 0.42 + 0.72 * max(dot(n, normalize(SUN)), 0.0); }
  float heapLit(vec3 n) { return min(1.06, 0.7 + 0.38 * max(dot(n, normalize(vec3(-0.45, 0.6, 0.75))), 0.0)); }
  float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
`;
const NOISE = /* glsl */`
  float h3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vnoise(vec3 x) {
    vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y),
               mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }
`;

const earthVert = /* glsl */`
  varying vec2 vUv; varying vec3 vObj; varying vec3 vN; varying vec3 vView;
  void main() {
    vUv = uv; vObj = position;
    vN = normalize(normalMatrix * normal);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;
const earthFrag = /* glsl */`
  uniform sampler2D uDay, uMask;
  uniform float uGrow, uKeepW, uKeepL, uTime, uClouds, uTint;
  uniform vec3 uG36;
  varying vec2 vUv; varying vec3 vObj; varying vec3 vN; varying vec3 vView;
  ${LIB}
  ${NOISE}
  void main() {
    vec3 d = normalize(vObj);
    float cell = hash(floor(vUv * vec2(360.0, 180.0)));     // surface cells, fixed to the globe
    // grow out from the equator, where the bent logo band sits
    if (uGrow * 1.25 - abs(d.y) < 0.02 + cell * 0.1) discard;
    float land = step(0.5, texture2D(uMask, vUv).r);
    float keep = mix(uKeepW, uKeepL, land);                  // crumbles away as its grains pour out
    if (keep < 0.002 || cell > keep) discard;

    vec3 col = texture2D(uDay, vUv).rgb;
    // on the way to the green section the continents turn Green 36, keeping their relief
    float lum = dot(col, vec3(0.3, 0.59, 0.11));
    col = mix(col, uG36 * (0.55 + 0.9 * lum), uTint * land);
    vec3 n = normalize(vN), v = normalize(vView), L = normalize(SUN);
    float cloud = smoothstep(0.56, 0.82, fbm(d * 3.2 + vec3(uTime * 0.012, 0.0, uTime * 0.007))) * uClouds;
    col = mix(col, vec3(0.97), cloud * 0.82);
    col *= globeLit(n);
    float spec = pow(max(dot(n, normalize(L + v)), 0.0), 70.0) * (1.0 - land) * (1.0 - cloud) * 0.5;
    col += vec3(spec);
    float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6);         // thin atmosphere at the limb
    col = mix(col, vec3(0.6, 0.8, 1.0), rim * 0.6);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const grainVert = /* glsl */`
  attribute vec3 aSphere; attribute vec3 aPile; attribute vec4 aRand; attribute vec3 aCol; attribute vec3 aPig; attribute float aType;
  uniform float uRot, uWater, uLand, uRadius, uPx, uD, uTint;
  uniform vec3 uEarthC, uBlue, uGreen, uGrain;
  uniform vec2 uBlueS, uGreenS;
  varying vec3 vCol;
  ${LIB}
  vec3 bez(vec3 a, vec3 b, vec3 c, float t) { return mix(mix(a, b, t), mix(b, c, t), t); }
  void main() {
    vec3 d = rotY(uRot) * aSphere;
    vec3 pos = uEarthC + d * uRadius * 1.004;
    bool water = aType < 0.5;
    float prog = water ? uWater : uLand;
    float show = step(0.0001, prog);        // grains exist only once their part of the globe starts pouring
    float size = uRadius * uGrain.x;
    vec3 col = mix(aCol, aPig, water ? 0.0 : uTint) * globeLit(d);   // land grains share the Green 36 tint

    vec3 pileC = water ? uBlue : uGreen;
    vec2 S = water ? uBlueS : uGreenS;
    float t = clamp((prog - (aPile.y * 0.62 + aRand.w * 0.23)) / 0.15, 0.0, 1.0);
    if (t > 0.0) {
      // settle just inside the powder surface, so the finished heap has a clean, filled outline
      vec3 end = pileC + vec3(aPile.x * S.x, aPile.y * S.y, aPile.z * S.x * 0.55) * 0.9;
      vec3 ctrl = vec3(mix(pos.x, end.x, 0.85), max(pos.y, end.y) + S.y * 0.25, mix(pos.z, end.z, 0.5));
      float te = t * t * (3.0 - 2.0 * t);
      pos = bez(pos, ctrl, end, te) + (aRand.xyz - 0.5) * S.x * 0.25 * sin(te * 3.14159);
      vec3 pn = normalize(vec3(aPile.x * 0.8, 1.0, 0.5 + aPile.z * 0.4));
      col = mix(col, aPig * heapLit(pn), te);              // real colour → pigment colour in flight
      size = mix(size, S.x * (water ? uGrain.y : uGrain.z) * 0.42, te);   // fine powder in flight and on the heap
    }
    vCol = col;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * show * uPx * uD / -mv.z;
    if (show < 0.5) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
  }
`;
const grainFrag = /* glsl */`
  varying vec3 vCol;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;                     // round grain
    gl_FragColor = vec4(vCol, 1.0);
  }
`;

const coreVert = /* glsl */`
  varying vec3 vObj; varying vec3 vN;
  void main() {
    vObj = position; vN = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const logoVert = /* glsl */`
  uniform float uBend, uSpin, uLogoW, uRadius;
  uniform vec3 uLogoC, uEarthC;
  varying vec2 vUv;
  ${LIB}
  void main() {
    vUv = uv;
    vec3 pos;
    if (uBend < 0.9999) {
      // bend inwards: curvature grows until the logo's two ends meet behind it
      float k = max(uBend, 1e-4) * TAU / uLogoW;
      vec2 lp = position.xy * uLogoW;
      float th = lp.x * k, ph = lp.y * k;
      vec3 dir = vec3(sin(th) * cos(ph), sin(ph), cos(th) * cos(ph));
      pos = uLogoC + (dir - vec3(0.0, 0.0, 1.0)) / k;
    } else {
      float th = position.x * TAU, ph = position.y * TAU;
      vec3 dir = vec3(sin(th) * cos(ph), sin(ph), cos(th) * cos(ph));
      pos = uEarthC + rotY(uSpin) * dir * uRadius * 1.006;
    }
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;
const logoFrag = /* glsl */`
  uniform sampler2D uMap; uniform float uFade;
  varying vec2 vUv;
  ${LIB}
  void main() {
    vec4 c = texture2D(uMap, vUv);
    float a = c.a * (gl_FrontFacing ? 1.0 : 0.4);
    if (hash(floor(vUv * vec2(240.0, 50.0))) > uFade) discard;   // dissolves in cells as the Earth takes over
    if (a < 0.02) discard;
    gl_FragColor = vec4(c.rgb, a);
  }
`;

/* ── scene ─────────────────────────────────────────────── */
async function init() {
  const [maskImg, dayImg] = await Promise.all([loadImage('assets/earth/earth-mask.png'), loadImage('assets/earth/earth-day.jpg')]);
  const G = buildGrains(maskImg, dayImg);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aSphere', new THREE.BufferAttribute(G.sphere, 3));
  geo.setAttribute('aCol', new THREE.BufferAttribute(G.col, 3));
  geo.setAttribute('aPig', new THREE.BufferAttribute(G.pig, 3));
  geo.setAttribute('aType', new THREE.BufferAttribute(G.type, 1));
  geo.setAttribute('aPile', new THREE.BufferAttribute(G.pile, 3));
  geo.setAttribute('aRand', new THREE.BufferAttribute(G.rand, 4));

  const land = N - G.water;
  const greenScale = Math.max(0.85, Math.cbrt(land / G.water));
  const U = {
    uRot: { value: BASE_ROT }, uWater: { value: 0 }, uLand: { value: 0 }, uTint: { value: 0 },
    uRadius: { value: 1 }, uPx: { value: 1 }, uD: { value: 10 },
    uEarthC: { value: new THREE.Vector3() }, uBlue: { value: new THREE.Vector3() }, uGreen: { value: new THREE.Vector3() },
    uBlueS: { value: new THREE.Vector2(1, 1) }, uGreenS: { value: new THREE.Vector2(1, 1) },
    // grain size in world units, chosen so N grains just cover each surface
    uGrain: { value: new THREE.Vector3(Math.sqrt(TAU / N) * 1.25, Math.sqrt(1.44 / G.water) * 1.3, Math.sqrt(1.44 / land) * 1.3) },
  };
  const grains = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, vertexShader: grainVert, fragmentShader: grainFrag }));
  grains.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(grains);

  // the Earth
  const tex = img => {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.NoColorSpace;   // shaders output raw sRGB, like the logo and grains
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    t.needsUpdate = true;
    return t;
  };
  const EU = { uDay: { value: tex(dayImg) }, uMask: { value: tex(maskImg) }, uGrow: { value: 0 },
    uKeepW: { value: 1 }, uKeepL: { value: 1 }, uTime: { value: 0 }, uClouds: { value: 1 },
    uTint: U.uTint, uG36: { value: new THREE.Vector3(...PIG_LAND) } };
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 128, 96), new THREE.ShaderMaterial({ uniforms: EU, vertexShader: earthVert, fragmentShader: earthFrag }));
  scene.add(earth);

  // soft atmosphere halo around the limb (normal blending, so it shows on the white page)
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    uniforms: { uAlpha: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform float uAlpha; varying vec2 vUv;
      void main(){ float r = length(vUv - 0.5) * 2.0;            // the Earth's edge sits at r = 1 / 1.5
        float a = pow(clamp(1.0 - (r - 0.66) / 0.34, 0.0, 1.0), 2.4) * smoothstep(0.62, 0.67, r) * uAlpha;   // outside the limb only
        gl_FragColor = vec4(0.55, 0.75, 1.0, a); }`,
    transparent: true, depthWrite: false,
  }));
  halo.renderOrder = 1;
  scene.add(halo);

  // heaps: a matte powder surface (fine grain, soft lumps, crumbly fill line) dusted with loose grains
  const heapProfile = [];
  for (let i = 0; i <= 60; i++) { const r = 1 - i / 60; heapProfile.push(new THREE.Vector2(Math.max(r, 1e-4), Math.pow(1 - r, 1.25))); }
  const heapGeo = new THREE.LatheGeometry(heapProfile, 160);
  const POWDER = `
    vec3 powderLight(vec3 base, vec3 n, vec3 p) {
      // soft wrap lighting: powder scatters light, so the shadow side never goes black
      float w = (dot(n, normalize(vec3(-0.45, 0.62, 0.72))) + 0.45) / 1.45;
      float grain = vnoise(p * 150.0) * 0.55 + vnoise(p * 340.0) * 0.45;   // grains ~1px across
      vec3 c = base * (0.6 + 0.5 * clamp(w, 0.0, 1.0)) * (0.86 + 0.28 * grain);
      c *= 1.0 + step(0.9, vnoise(p * 520.0)) * 0.22;                     // a few bright specks
      c *= mix(0.8, 1.0, smoothstep(0.0, 0.22, p.y));                       // settles darker at the foot
      return c;
    }`;
  const heapCore = color => {
    const m = new THREE.Mesh(heapGeo, new THREE.ShaderMaterial({
      uniforms: { uH: { value: 0 }, uColor: { value: new THREE.Vector3(...color) } },
      vertexShader: `varying vec3 vObj; varying vec3 vN; ${NOISE}
        void main() {
          // lumps: nudge the surface a little so the silhouette isn't a perfect cone
          float lump = (vnoise(position * 7.0) - 0.5) * 0.05 + (vnoise(position * 19.0) - 0.5) * 0.018;
          vec3 pos = position + normal * lump * smoothstep(0.0, 0.08, position.y);
          vObj = pos; vN = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }`,
      fragmentShader: `uniform float uH; uniform vec3 uColor; varying vec3 vObj; varying vec3 vN; ${NOISE} ${POWDER}
        void main() {
          if (vObj.y > uH + (vnoise(vObj * vec3(22.0, 40.0, 22.0)) - 0.5) * 0.07) discard;   // crumbly fill line
          vec3 n = normalize(vN + (vec3(vnoise(vObj * 11.0 + 1.7), vnoise(vObj * 11.0 + 5.1), vnoise(vObj * 11.0 + 9.3)) - 0.5) * 0.55);
          gl_FragColor = vec4(powderLight(uColor, n, vObj), 1.0);
        }`,
    }));
    m.visible = false;
    scene.add(m);
    return m;
  };
  // a light spill of loose powder round the foot only (nothing on the slopes, so the outline stays clean)
  const DUST = matchMedia('(max-width: 760px)').matches ? 900 : 1800;
  const heapDust = color => {
    const pos = new Float32Array(DUST * 3), rnd = new Float32Array(DUST * 2);
    for (let i = 0; i < DUST; i++) {
      const r = 0.95 + Math.pow(Math.random(), 1.6) * 0.1, a = Math.random() * TAU;
      const y = Math.random() * 0.012;
      pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
      rnd.set([Math.random(), Math.random()], i * 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aR', new THREE.BufferAttribute(rnd, 2));
    const pts = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uBase: { value: new THREE.Vector3() }, uS: { value: new THREE.Vector2(1, 1) }, uH: { value: 0 },
        uColor: { value: new THREE.Vector3(...color) }, uDpr: { value: 1 } },
      vertexShader: `attribute vec2 aR; uniform vec3 uBase, uColor; uniform vec2 uS; uniform float uH, uDpr; varying vec3 vC; ${LIB}
        void main() {
          vec3 p = uBase + vec3(position.x * uS.x, position.y * uS.y, position.z * uS.x * 0.55);
          vec3 n = normalize(vec3(position.x * 0.8, 1.0, 0.5 + position.z * 0.4));
          vC = uColor * heapLit(n) * (0.72 + aR.y * 0.5);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (1.1 + aR.x * 1.9) * uDpr;
          if (position.y > uH - 0.004) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);   // not settled yet
        }`,
      fragmentShader: `varying vec3 vC; void main() { vec2 c = gl_PointCoord - 0.5; if (dot(c, c) > 0.25) discard; gl_FragColor = vec4(vC, 1.0); }`,
    }));
    pts.frustumCulled = false;
    pts.visible = false;
    scene.add(pts);
    return pts;
  };
  const blueCore = heapCore(PIG_WATER), greenCore = heapCore(PIG_LAND);
  const blueDust = heapDust(PIG_WATER), greenDust = heapDust(PIG_LAND);

  // the real logo as a bendable surface
  // the same file the page's welcome logo picked for this screen, already downloaded
  const logoTex = await new THREE.TextureLoader().loadAsync(document.querySelector('.welcome__name img').currentSrc || 'assets/logo-2000.webp');
  logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const aspect = logoTex.image.height / logoTex.image.width;
  const LU = { uMap: { value: logoTex }, uBend: { value: 0 }, uSpin: { value: 0 }, uLogoW: { value: 1 }, uRadius: U.uRadius,
    uLogoC: { value: new THREE.Vector3() }, uEarthC: U.uEarthC, uFade: { value: 1 } };
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(1, aspect, 240, 48), new THREE.ShaderMaterial({
    uniforms: LU, vertexShader: logoVert, fragmentShader: logoFrag,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }));
  logo.frustumCulled = false;
  logo.renderOrder = 2;
  scene.add(logo);

  const D = 10;
  U.uD.value = D;
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.z = D;
  let vw = 1, vh = 1, unit = 1;   // unit = world units per CSS px on the z = 0 plane
  let quality = 1;                 // drops (never rises) if this machine can't hold the frame rate
  let lastKey = '', slow = 0, hidden = false;

  function resize() {
    vw = innerWidth; vh = innerHeight;
    const dpr = Math.max(0.6, Math.min(devicePixelRatio, 1.5) * quality);
    renderer.setPixelRatio(dpr);
    renderer.setSize(vw, vh, false);
    camera.aspect = vw / vh; camera.updateProjectionMatrix();
    unit = (2 * D * Math.tan(THREE.MathUtils.degToRad(17.5))) / vh;
    U.uPx.value = dpr / unit;
    lastKey = '';                  // resizing clears the canvas: draw the next frame
  }
  addEventListener('resize', resize);
  resize();
  const toWorld = (x, y, out = new THREE.Vector3()) => out.set((x - vw / 2) * unit, (vh / 2 - y) * unit, 0);

  /* ── scroll → story ──────────────────────────────────── */
  // Welcome scene (intro progress p):
  //   0.03–0.20 logo bends · 0.19–0.32 the Earth grows out of it · 0.32–0.50 one full spin
  //   0.52–0.60 sets to the horizon (top 25% showing) · 0.60–0.88 statement (ui.js)
  //   0.90–1.00 rises back to the centre · then glides to the blue heap, then the green one
  const intro = document.querySelector('.intro');
  const introPin = intro.querySelector('.intro__pin');
  const blue = document.querySelector('.pig--blue');
  const green = document.querySelector('.pig--green');
  const blueSlot = blue.querySelector('[data-pile]'), greenSlot = green.querySelector('[data-pile]');
  const blueEarth = blue.querySelector('.pig__earth'), greenEarth = green.querySelector('.pig__earth');
  const welcomePre = document.querySelector('.welcome__pre');
  const welcomeLogo = document.querySelector('.welcome__name img');
  const bendStart = 0.03;

  const pinned = el => clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight - vh));
  const arriving = el => clamp(1 - el.getBoundingClientRect().top / vh);
  const raw = () => ({ intro: pinned(intro), blueIn: arriving(blue), blue: pinned(blue), greenIn: arriving(green), green: pinned(green) });
  let sm = raw(), last = 0, time = 0;
  // write a style only when it changes: a write every frame re-styles the page every frame
  const styled = new WeakMap();
  const setStyle = (el, prop, v) => {
    let had = styled.get(el);
    if (!had) styled.set(el, had = {});
    if (had[prop] === v) return;
    had[prop] = v;
    if (prop.startsWith('--')) el.style.setProperty(prop, v); else el.style[prop] = v;
  };
  let latchW = 0, latchL = 0, pourW = 0, pourL = 0;

  // a sphere near the camera looks bigger than its radius: size it by how it should look on screen
  const trueRadius = apparent => apparent * D / Math.sqrt(D * D + apparent * apparent);
  function spot(el, out) {
    const r = el.getBoundingClientRect(), pin = el.closest('.pig__pin').getBoundingClientRect();
    toWorld(r.left + r.width / 2, r.top - pin.top + r.height / 2, out);   // where it sits once pinned
    return trueRadius((r.width / 2) * unit);
  }
  function heap(slot, out, size, scale = 1) {
    const r = slot.getBoundingClientRect();
    toWorld(r.left + r.width / 2, r.bottom - r.height * 0.06, out);
    const radius = Math.min(r.width * 0.46, r.height * 0.75) * unit * scale;
    size.set(radius, radius * 0.72);
  }
  function placeCore(mesh, dust, base, size, prog) {
    const h = clamp((prog - 0.3) / 0.62);                // height the settled powder has reached
    mesh.visible = h > 0;
    mesh.position.copy(base);
    mesh.scale.set(size.x * 0.96, size.y * 0.96, size.x * 0.55 * 0.96);
    mesh.material.uniforms.uH.value = h;
    const du = dust.material.uniforms;
    dust.visible = h > 0;
    du.uBase.value.copy(base); du.uS.value.copy(size); du.uH.value = h;
    du.uDpr.value = renderer.getPixelRatio();
  }

  const E = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), tmp3 = new THREE.Vector3();

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now; time += dt;
    const target = raw(), k = reduced ? 1 : 1 - Math.exp(-dt / 0.09);
    for (const key in sm) sm[key] = mix(sm[key], target[key], k);
    const p = sm.intro;

    // Show exactly one wordmark. The HTML image gives way when the mesh starts to bend.
    const bending = p >= bendStart;
    setStyle(welcomePre, 'opacity', (1 - seg(p, 0, bendStart)).toFixed(3));
    setStyle(welcomePre, 'transform', `translateY(${(-seg(p, 0, bendStart) * 30).toFixed(1)}px)`);
    setStyle(welcomeLogo, 'opacity', bending ? '0' : '1');

    // bend, then the Earth grows out of the band
    const narrow = vw <= 760, cx = document.documentElement.clientWidth / 2;
    const logoRect = welcomeLogo.getBoundingClientRect();
    const W = logoRect.width * unit, R0 = W / TAU;
    LU.uLogoW.value = W;
    toWorld(logoRect.left + logoRect.width / 2, introPin.clientHeight / 2, LU.uLogoC.value);
    LU.uBend.value = ease(seg(p, bendStart, 0.2));
    const grow = seg(p, 0.19, 0.32);
    EU.uGrow.value = grow;
    LU.uFade.value = 1 - seg(p, 0.24, 0.32);
    logo.visible = bending && LU.uFade.value > 0;
    // exactly one turn, then it holds still
    const spin = TAU * ease(seg(p, 0.32, 0.5));
    LU.uSpin.value = spin;
    U.uRot.value = BASE_ROT + spin;
    earth.rotation.y = BASE_ROT + spin;
    EU.uTime.value = time;

    // centre → horizon (top quarter showing, centred at the bottom) → back to centre
    const m = Math.min(vw, vh), settle = ease(seg(p, 0.2, 0.33));
    const Rc = trueRadius(m * (narrow ? 0.36 : 0.32) * unit);
    toWorld(cx, vh * 0.5, tmp3);
    E.copy(LU.uLogoC.value).setZ(-R0).lerp(tmp3, settle);
    let radius = mix(R0, Rc, settle);
    const Ra = vh * 0.62;                                  // apparent horizon radius, px
    const atHorizon = ease(seg(p, 0.52, 0.6)) * (1 - ease(seg(p, 0.9, 1)));
    E.lerp(toWorld(cx, vh + Ra * 0.5, tmp), atHorizon);   // 25% of the diameter above the bottom edge
    radius = mix(radius, trueRadius(Ra * unit), atHorizon);

    // glide from the centre to its place over the blue heap as that section arrives
    const bIn = ease(sm.blueIn);
    if (bIn > 0) { const r1 = spot(blueEarth, tmp); E.lerp(tmp, bIn); radius = mix(radius, r1, bIn); }
    // then across to the green heap
    const gIn = ease(sm.greenIn);
    // land turns Green 36 from the end of the blue pour until it reaches the green section
    U.uTint.value = ease(clamp(seg(sm.blue, 0.85, 1) * 0.3 + sm.greenIn * 0.7));
    if (gIn > 0) { const r2 = spot(greenEarth, tmp2); E.lerp(tmp2, gIn); radius = mix(radius, r2, gIn); }
    U.uEarthC.value.copy(E);
    U.uRadius.value = radius;
    earth.position.copy(E);
    earth.scale.setScalar(radius);

    // pours play forward and stay poured while the heaps are on screen or above;
    // scrolling back up past the blue section, the pigment flows back into the Earth
    // (gently, a rewind), so the earlier scenes show the whole globe again
    // before the Earth has formed, there is nothing to rewind: clear it at once
    if (target.intro < 0.25 || sm.intro < 0.25) { latchW = latchL = pourW = pourL = 0; }
    else if (target.blueIn < 0.4) { latchW = latchL = 0; }
    else {
      latchW = Math.max(latchW, ease(seg(target.blue, 0.04, 0.8)));
      latchL = Math.max(latchL, ease(seg(target.green, 0.04, 0.8)));
    }
    const kBack = reduced ? 1 : 1 - Math.exp(-dt / 0.35);
    pourW = mix(pourW, latchW, latchW < pourW ? kBack : k); pourL = mix(pourL, latchL, latchL < pourL ? kBack : k);
    if (Math.abs(pourW - latchW) < (latchW ? 1e-4 : 0.04)) pourW = latchW;   // the last stray grains of a rewind land at once
    if (Math.abs(pourL - latchL) < (latchL ? 1e-4 : 0.04)) pourL = latchL;
    U.uWater.value = pourW; U.uLand.value = pourL;
    setStyle(blue, '--heap', pourW.toFixed(3));
    setStyle(green, '--heap', pourL.toFixed(3));

    EU.uKeepW.value = 1 - ease(seg(pourW, 0, 0.25));
    EU.uKeepL.value = 1 - ease(seg(pourL, 0, 0.25));
    EU.uClouds.value = 1 - seg(pourW, 0, 0.15);
    earth.visible = grow > 0 && (EU.uKeepW.value > 0 || EU.uKeepL.value > 0);

    heap(blueSlot, U.uBlue.value, U.uBlueS.value);
    heap(greenSlot, U.uGreen.value, U.uGreenS.value, greenScale);
    placeCore(blueCore, blueDust, U.uBlue.value, U.uBlueS.value, pourW);
    placeCore(greenCore, greenDust, U.uGreen.value, U.uGreenS.value, pourL);

    halo.position.copy(E);
    halo.scale.setScalar(radius * 3);
    halo.material.uniforms.uAlpha.value = 0.55 * ease(seg(grow, 0.3, 1)) * (1 - pourW);
    halo.visible = earth.visible;

    // draw only when something on the canvas changed; past the green section nothing is
    // left to draw, so the canvas is hidden and the rest of the page scrolls freely
    let settled = pourW === latchW && pourL === latchL;
    for (const key in sm) if (Math.abs(sm[key] - target[key]) > 5e-4) settled = false;
    const gone = settled && green.getBoundingClientRect().bottom < 1;
    if (gone !== hidden) { hidden = gone; canvas.style.visibility = gone ? 'hidden' : ''; }
    if (gone) { lastKey = ''; return; }
    const key = [vw, vh, Number(logo.visible), LU.uBend.value, E.x, E.y, radius, U.uBlue.value.x, U.uBlue.value.y, U.uGreen.value.x, U.uGreen.value.y]
      .map(v => v.toFixed(4)).join();
    if (settled && !earth.visible && key === lastKey) return;   // still frame: keep the last one
    lastKey = key;
    renderer.render(scene, camera);

    // a slow machine gets fewer pixels rather than a stuttering story
    if (!reduced && quality > 0.55 && dt > 0) {
      slow = dt > 1 / 38 ? slow + dt : Math.max(0, slow - dt * 0.5);
      if (slow > 1.2) { slow = 0; quality *= 0.8; resize(); }
    }
  }
  document.documentElement.classList.add('webgl-ready');
  requestAnimationFrame(frame);
}

// start last, once every constant above is defined
if (renderer) init().catch(err => { console.error(err); document.documentElement.classList.add('no-webgl'); });
