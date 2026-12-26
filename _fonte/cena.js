// Cena 3D da home da Just Fast. Um único canvas fixo; a rolagem move a câmera e o relógio do céu.
import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { desenhaApp, desenhaSite, desenhaCamada } from './telas.js';

const { lerp, clamp, smoothstep } = THREE.MathUtils;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const COR = (h) => new THREE.Color(h);
const PASSO = 16; // distância entre as estações, no eixo x

export function iniciaCena(canvas, op) {
  const { base, calmo, prefs } = op;
  const estreita = matchMedia('(max-aspect-ratio:9/10),(max-width:760px)'); // igual ao estilo.css
  const fraca = !!op.fraca, leve = fraca || Math.min(innerWidth, innerHeight) < 700;

  const renderer = new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: !!window.__teste, antialias: !fraca, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  // nitidez: em tela comum desenha a 1,5x e reduz, o que alisa as bordas; nunca abaixo da resolução da tela
  const nativo = devicePixelRatio || 1, piso = fraca ? 0.4 : Math.min(nativo, 1.5);
  let dpr = fraca ? 0.7 : Math.min(Math.max(nativo, 1.5), 2);
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 900);

  /* ---------- céu ---------- */
  const uCeu = {
    zen: { value: COR('#040a3c') }, mei: { value: COR('#0c1f7a') }, hor: { value: COR('#59b8ff') },
    sol: { value: V(0, 0, -1) }, corSol: { value: COR('#ffd2a0') }, noite: { value: 1 }, brilho: { value: 0 }, t: { value: 0 }, nuvem: { value: nuvens() },
  };
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: uCeu,
    vertexShader: `varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `
      varying vec3 d; uniform vec3 zen,mei,hor,sol,corSol; uniform float noite,brilho,t; uniform sampler2D nuvem;
      float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      void main(){
        vec3 v=normalize(d); float h=max(v.y,0.);
        vec3 c=mix(hor,mei,smoothstep(0.,.17,h)); c=mix(c,zen,smoothstep(.1,.5,h));
        float s=max(dot(v,sol),0.);
        c+=corSol*(pow(s,9.)*.28+pow(s,90.)*.5)*brilho*smoothstep(-.02,.02,v.y);
        c+=vec3(1.,.93,.8)*smoothstep(.99935,.9996,s)*3.*brilho;
        vec2 q=vec2(v.x,v.z)/(h+.09); float nu=h>.001?textureLod(nuvem,(q*vec2(.55,1.9)+vec2(t*.006,0.))/32.,0.).r:0.;
        nu=smoothstep(.5,.86,nu)*smoothstep(.015,.1,h)*smoothstep(.55,.2,h);
        vec3 cn=mix(mix(mei,hor,.55),mix(vec3(1.),corSol,.45),brilho);
        c=mix(c,cn,nu*mix(.35,.62,brilho));
        if(noite>.01){ vec3 g=v*150., ce=floor(g); float e=h3(ce);
        float es=step(.9965,e)*smoothstep(.42,.05,length(fract(g)-.5));
        c+=es*noite*smoothstep(.05,.3,h)*(.6+.4*sin(t*1.7+e*900.))*vec3(.85,.93,1.)*1.3; }
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  ceu.frustumCulled = false; /* por último: só pinta onde nada cobre */ ceu.renderOrder = 5; cena.add(ceu);
  cena.fog = new THREE.Fog('#59b8ff', 40, 330);

  // [zênite, meio, horizonte, cor da água, altura do sol, noite, brilho]
  const HORAS = [
    ['#030838', '#0b1c74', '#3f9bf0', '#020c3a', -0.05, 1, 0.0],
    ['#0a2486', '#1c50c0', '#ffbe8c', '#062a74', 0.045, 0.25, 1.0],
    ['#0f3cae', '#2f74dc', '#ffd9b0', '#0a429c', 0.12, 0, 0.95],
    ['#4d9df2', '#9fd0ff', '#eef7ff', '#2f7fd0', 0.3, 0, 0.55],
  ].map((l) => l.map((v) => (typeof v === 'string' ? COR(v) : v)));

  /* ---------- água ---------- */
  const agua = new Water(new THREE.PlaneGeometry(900, 900), {
    textureWidth: fraca ? 160 : leve ? 320 : 512, textureHeight: fraca ? 160 : leve ? 320 : 512,
    waterNormals: ondas(), sunDirection: V(0, 1, 0), sunColor: 0xffffff, waterColor: 0x020c3a, distortionScale: 0.85, fog: true,
  });
  agua.material.uniforms.size.value = 6.5;
  const reflete = agua.onBeforeRender; let economia = fraca, nQ = 0; // em placa fraca, o reflexo atualiza em quadros alternados
  agua.onBeforeRender = function (...a) { if (economia && ++nQ % 2) return; reflete.apply(this, a); };
  agua.rotation.x = -Math.PI / 2; cena.add(agua);

  function nuvens() { // ruído pronto numa textura que se repete, em vez de calcular em cada pixel
    const N = 512, C = 32, dado = new Uint8Array(N * N), soma = new Float32Array(N * N); let s = 5; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let o = 0, a = 0.5, c = C; o < 4; o++, a *= 0.5, c *= 2) { const m = Float32Array.from({ length: c * c }, r), k = c / N;
      for (let y = 0; y < N; y++) { const v = y * k, iy = v | 0, fy = v - iy, sy = fy * fy * (3 - 2 * fy), A = iy * c, B = ((iy + 1) % c) * c;
        for (let x = 0; x < N; x++) { const u = x * k, ix = u | 0, fx = u - ix, sx = fx * fx * (3 - 2 * fx), jx = (ix + 1) % c, p = m[A + ix] + (m[A + jx] - m[A + ix]) * sx, q = m[B + ix] + (m[B + jx] - m[B + ix]) * sx; soma[y * N + x] += a * (p + (q - p) * sy); } } }
    for (let i = 0; i < soma.length; i++) dado[i] = Math.min(255, soma[i] * 262);
    const t = new THREE.DataTexture(dado, N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  function ondas() {
    const N = 256, dado = new Uint8Array(N * N * 4), w = [];
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) { const k = 2 + i * 0.62, a = r() * 6.283; w.push([Math.round(Math.cos(a) * k), Math.round(Math.sin(a) * k), r() * 6.283, 1 / (k * 1.15)]); }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let gx = 0, gy = 0;
      for (const [kx, ky, f, a] of w) { const c = Math.cos(((kx * x + ky * y) / N) * 6.28318 + f) * a; gx += c * kx; gy += c * ky; }
      const nx = -gx * 0.13, ny = -gy * 0.13, l = 1 / Math.hypot(nx, ny, 1), o = (y * N + x) * 4;
      dado[o] = (nx * l * 0.5 + 0.5) * 255; dado[o + 1] = (ny * l * 0.5 + 0.5) * 255; dado[o + 2] = (l * 0.5 + 0.5) * 255; dado[o + 3] = 255;
    }
    const t = new THREE.DataTexture(dado, N, N);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.needsUpdate = true; return t;
  }

  /* ---------- luz de estúdio para os reflexos do metal ---------- */
  {
    const e = new THREE.Scene(); e.background = COR('#0a2380');
    const faixa = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: COR(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    faixa('#ffffff', 7, -5, 7, 5, 9, 2); faixa('#bfe6ff', 5, 8, 3, 4, 1.6, 9); faixa('#ffc48a', 6, 5, 0.6, -8, 12, 1.4);
    faixa('#59b8ff', 3, -9, 1, -1, 3, 10); faixa('#020730', 1, 0, -7, 0, 20, 20); faixa('#ffffff', 2.5, 1, 1, 10, 7, 0.7);
    const p = new THREE.PMREMGenerator(renderer); cena.environment = p.fromScene(e, 0.02).texture; p.dispose();
  }
  const frente = new THREE.DirectionalLight('#dbeaff', 1.6), contra = new THREE.DirectionalLight('#ffc48a', 0);
  cena.add(frente, frente.target, contra, contra.target);

  /* ---------- estação 0: o logo ---------- */
  const est = [0, 1, 2, 3, 4].map((i) => { const g = new THREE.Group(); g.position.x = i * PASSO; cena.add(g); return g; });
  const logo = new THREE.Group(); est[0].add(logo);
  const P = (x, y) => [(x - 228) / 100, (185 - y) / 100];
  const forma = (f) => { const s = new THREE.Shape(); f({ m: (x, y) => s.moveTo(...P(x, y)), l: (x, y) => s.lineTo(...P(x, y)), c: (a, b, d, e, x, y) => s.bezierCurveTo(...P(a, b), ...P(d, e), ...P(x, y)) }); return s; };
  const fJ = forma((s) => { s.m(207, 100); s.l(248, 100); s.l(209, 221); s.c(202, 243, 187, 259, 163, 259); s.l(92, 259); s.l(113, 228); s.l(156, 228); s.c(165, 228, 171, 222, 174, 212); });
  const fF = forma((s) => { s.m(290, 97); s.l(417, 97); s.l(379, 136); s.l(293, 136); s.l(287, 157); s.l(363, 157); s.l(330, 192); s.l(277, 192); s.l(258, 245); s.c(240, 254, 219, 260, 195, 262); s.c(210, 250, 217, 240, 221, 226); s.l(257, 118); s.c(262, 103, 272, 97, 290, 97); });
  const ciano = COR('#74f3ff'), meio = COR('#0a93ff'), fundo = COR('#0a27b4');
  const metal = new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.12, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, emissive: '#0a3cff', emissiveIntensity: 0.12, envMapIntensity: 1.5 });
  const letra = (f) => {
    const g = new THREE.ExtrudeGeometry(f, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.055, bevelSize: 0.04, bevelOffset: -0.03, bevelSegments: 4, curveSegments: 20 });
    g.translate(0, 0, -0.17);
    const p = g.attributes.position, c = new Float32Array(p.count * 3), k = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const t = clamp((0.88 - p.getY(i)) / 1.65 + p.getX(i) * 0.1, 0, 1); t < 0.45 ? k.lerpColors(ciano, meio, t / 0.45) : k.lerpColors(meio, fundo, (t - 0.45) / 0.55); c.set([k.r, k.g, k.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return new THREE.Mesh(g, metal);
  };
  const J = letra(fJ), F = letra(fF); logo.add(J, F);

  // órbita: elipse inclinada, grossa na frente e fina atrás, como no logo
  const GIRO = 0.5, RA = 2.12, RB = 0.86, RZ = 1.25;
  const orb = (a, alvo = V(0, 0, 0)) => { const x = Math.cos(a) * RA, y = Math.sin(a) * RB; return alvo.set(x * Math.cos(GIRO) - y * Math.sin(GIRO), x * Math.sin(GIRO) + y * Math.cos(GIRO) + 0.05, -Math.sin(a) * RZ); };
  const SEG = 220, LADO = 10;
  const anel = (() => {
    const pos = [], idx = [];
    for (let i = 0; i <= SEG; i++) {
      const a = 0.12 + (i / SEG) * 6.2, c = orb(a), t = orb(a + 0.01).sub(c).normalize(), n = V(0, 0, 1).cross(t).normalize(), b = t.clone().cross(n);
      const baixo = Math.max(0, -Math.sin(a + 0.35)), ponta = Math.min(1, Math.min(i, SEG - i) / 34);
      const larg = (0.028 + 0.105 * Math.pow(baixo, 1.3)) * Math.pow(ponta, 0.8), esp = Math.min(larg, 0.035);
      for (let j = 0; j < LADO; j++) { const q = (j / LADO) * 6.28318; pos.push(...c.clone().addScaledVector(n, Math.cos(q) * larg).addScaledVector(b, Math.sin(q) * esp).toArray()); }
      if (i < SEG) for (let j = 0; j < LADO; j++) { const A = i * LADO + j, B = i * LADO + ((j + 1) % LADO); idx.push(A, B, A + LADO, B, B + LADO, A + LADO); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#2fb4ff', emissive: '#0a6cff', emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.22, clearcoat: 1, side: THREE.DoubleSide }));
  })();
  logo.add(anel);

  const texBrilho = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.translate(128, 128);
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 128); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.07, 'rgba(210,245,255,.95)'); r.addColorStop(0.2, 'rgba(90,190,255,.3)'); r.addColorStop(0.55, 'rgba(40,120,255,.06)'); r.addColorStop(1, 'rgba(0,60,255,0)');
    g.fillStyle = r; g.fillRect(-128, -128, 256, 256); g.fillStyle = 'rgba(225,248,255,.9)';
    for (let i = 0; i < 4; i++) { const L = i % 2 ? 66 : 122; g.save(); g.rotate(0.12 + (i * Math.PI) / 4); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, 3.4, L, 0); g.quadraticCurveTo(0, -3.4, -L, 0); g.fill(); g.restore(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const brilho = (tam) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); s.scale.setScalar(tam); return s; };
  const estrela = brilho(1.35); logo.add(estrela);
  const luzE = new THREE.PointLight('#9fe4ff', 5, 6, 1.6); estrela.add(luzE);
  const rastro = Array.from({ length: 16 }, (_, i) => { const s = brilho(0.34 * (1 - i / 18)); s.material.opacity = 0.5 * (1 - i / 16); logo.add(s); return s; });

  /* ---------- aparelhos ---------- */
  const ret = (w, h, r) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const plano = (w, h, r) => { const g = new THREE.ShapeGeometry(ret(w, h, r), 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
  const corpo = (w, h, r, e, cor) => { const b = 0.018, g = new THREE.ExtrudeGeometry(ret(w - 2 * b, h - 2 * b, r - b), { depth: e - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -e / 2 + b); return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: cor, metalness: 0.75, roughness: 0.28, clearcoat: 0.6 })); };
  const carrega = new THREE.TextureLoader(), aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const foto = (n) => { const t = carrega.load(base + 'assets/img/projeto' + n + '.webp'); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const tela = (w, h, r, map) => new THREE.Mesh(plano(w, h, r), new THREE.MeshBasicMaterial({ map, toneMapped: false, fog: false }));
  const fone = (map, prop = 2.2) => { const g = new THREE.Group(), w = 0.96, h = w * prop, c = corpo(w + 0.09, h + 0.09, 0.15, 0.1, '#10226e'), t = tela(w, h, 0.11, map); t.position.z = 0.052; g.add(c, t); g.userData = { corpo: c, tela: t, w, h }; return g; };
  const janela = (map, w, prop) => { const g = new THREE.Group(), h = w * prop, c = corpo(w + 0.07, h + 0.07, 0.08, 0.07, '#c9ddf7'), t = tela(w, h, 0.05, map); t.position.z = 0.037; g.add(c, t); g.userData = { tela: t }; return g; };
  const poe = (pai, o, x, y, z, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(0, ry, rz); o.scale.setScalar(s); o.userData.casa = o.position.clone(); o.userData.ry = ry; pai.add(o); return o; };

  const p1 = [poe(est[1], janela(foto('1.3'), 4.1, 637 / 1400), -0.15, 0.25, -0.35, -0.24), poe(est[1], fone(foto('1.1'), 775 / 348), 1.75, -0.12, 0.75, -0.36, 0, 0.86)];
  const p2 = ['2.4', '2.3', '2.2', '2.1'].map((n, i) => { const k = 3 - i; return poe(est[2], fone(foto(n), 2.18), -1.5 + k * 1.02, 0.02 + (k % 2) * 0.16, 0.6 - k * 0.42, 0.16 - k * 0.12); });
  const p3 = [poe(est[3], janela(foto('3.1'), 2.9, 697 / 1392), 0.8, 0.98, -1.2, -0.3), poe(est[3], janela(foto('3.3'), 2.6, 757 / 1400), 0.95, -0.66, 0.35, -0.4), poe(est[3], janela(foto('3.4'), 3.5, 642 / 1400), -0.6, 0.12, 0.2, 0.14)];

  /* ---------- estação 4: o celular do visitante ---------- */
  const texC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return { c, t, g: c.getContext('2d') }; };
  const app = texC(540, 1188), rab = texC(540, 1188), site = texC(1120, 700);
  const misto = (a, b) => new THREE.ShaderMaterial({ // rabisco -> app pronto, com uma borda de luz passando
    uniforms: { a: { value: a }, b: { value: b }, k: { value: 0 }, op: { value: 1 } }, transparent: true,
    vertexShader: `varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 u; uniform sampler2D a,b; uniform float k,op;
      void main(){ float l=(1.-u.y)*.8+u.x*.2, c=k*1.2-.1; vec3 r=mix(texture2D(a,u).rgb,texture2D(b,u).rgb,smoothstep(c+.012,c-.012,l));
        r+=vec3(.35,.75,1.)*exp(-pow((l-c)*34.,2.))*step(.001,k)*step(k,.999); gl_FragColor=vec4(r,op); #include <colorspace_fragment>
      }`.replace('; #include', ';\n#include'),
  });
  const seu = new THREE.Group(); est[4].add(seu);
  const meu = fone(app.t, 2.2); seu.add(meu);
  const matApp = misto(rab.t, app.t); meu.userData.tela.material = matApp;
  const jan = janela(site.t, 3.0, 700 / 1120); poe(est[4], jan, 1.05, 0.32, -1.0, -0.2);
  const camadas = [0, 1, 2].map((i) => {
    const x = texC(540, 1188), m = new THREE.Mesh(plano(0.96, 2.11, 0.11), new THREE.MeshBasicMaterial({ map: x.t, transparent: true, toneMapped: false, side: THREE.DoubleSide, fog: false }));
    const aro = new THREE.Mesh(corpo(1.0, 2.15, 0.12, 0.04, '#2f8bff').geometry, new THREE.MeshPhysicalMaterial({ color: '#2f8bff', metalness: 0.5, roughness: 0.25, transparent: true, opacity: 0.9 }));
    aro.position.z = -0.024; m.add(aro); m.userData = { x, aro }; meu.add(m); return m;
  });
  const pulso = brilho(0.7); meu.add(pulso);
  function pintaTudo() {
    desenhaApp(app.g, prefs, false); desenhaApp(rab.g, prefs, true); desenhaSite(site.g, prefs);
    app.t.needsUpdate = rab.t.needsUpdate = site.t.needsUpdate = true;
    camadas.forEach((m, i) => { desenhaCamada(m.userData.x.g, i, prefs); m.userData.x.t.needsUpdate = true; });
  }
  let giro = 0, kApp = 0, alvoK = 0, pop = 0;
  pintaTudo();

  /* ---------- riscos de velocidade ---------- */
  const NR = 70, riscos = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.008, 0.008), new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), NR);
  const dR = Array.from({ length: NR }, () => [Math.random(), 0.15 + Math.random() * 4.6, -7 + Math.random() * 10, 0.6 + Math.random() * 1.4, 1 + Math.random() * 3]);
  riscos.frustumCulled = false; cena.add(riscos); const mR = new THREE.Matrix4();

  /* ---------- rolagem -> estação ---------- */
  const blocos = [...document.querySelectorAll('[data-etapa]')]; const ordem = blocos.map((b, i) => +(b.dataset.etapa || i)); let faixas = [], fim = 0;
  function mede() {
    const w = innerWidth, h = canvas.clientHeight || innerHeight; dpr = Math.max(piso, Math.min(dpr, Math.sqrt(7e6 / (w * h))));
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    faixas = blocos.map((b) => { const r = b.getBoundingClientRect(), a = r.top + scrollY; return [a, Math.max(a, a + r.height - innerHeight)]; });
    fim = faixas.at(-1)[1] + innerHeight;
  }
  function posicao(y) {
    for (let i = 0; i < faixas.length; i++) {
      const [a, b] = faixas[i];
      if (y <= b) { if (y >= a) return [ordem[i], b > a ? (y - a) / (b - a) : 0]; const ant = faixas[i - 1]; if (!ant) return [ordem[0], 0]; return [lerp(ordem[i - 1], ordem[i], (y - ant[1]) / Math.max(1, a - ant[1])), 1]; }
    }
    return [ordem.at(-1), 1];
  }

  /* ---------- interação ---------- */
  let mx = 0, my = 0, px = 0, py = 0, arr = null, gx = 0, gy = 0, vx = 0;
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }
    if (arr) { vx = (e.clientX - arr.x) * 0.009; gx += vx; gy = clamp(gy + (e.clientY - arr.y) * 0.004, -0.5, 0.5); arr = { x: e.clientX, y: e.clientY }; }
  }, { passive: true });
  canvas.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY }; canvas.classList.add('girando'); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { arr = null; canvas.classList.remove('girando'); });

  /* ---------- quadro ---------- */
  let Sx = ordem[0], Lx = 0, vel = 0, tempo = 0, abertura = calmo ? 1 : 0; const c1 = COR('#fff'), tmp = V(0, 0, 0);
  const sai = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
  // enquadramento por estação: [largura que precisa caber no celular, distância no desktop, altura do objeto]
  const QUADRO = [[4.7, 8.6, 1.95], [4.9, 8.4, 1.85], [4.7, 7.6, 1.75], [5.3, 8.6, 1.95], [3.1, 7.4, 1.8], [3.9, 7.0, 1.75]];

  function pinta(S, L, dt) {
    tempo += dt; abertura = Math.min(1, abertura + dt / 2.6);
    const i = Math.min(5, Math.floor(S)), f = S - i, s = f * f * f * (f * (f * 6 - 15) + 10), j = Math.min(5, i + 1);
    const X = (k) => Math.min(k, 4) * PASSO, q = (n) => lerp(QUADRO[i][n], QUADRO[j][n], s), a = cam.aspect, alto = estreita.matches;
    const tan = Math.tan((18 * Math.PI) / 180);
    const dist = api.centro ? api.centro : alto ? Math.max(9.6, q(0) / (2 * tan * a)) : Math.max(q(1), (q(0) * 1.1) / (2 * tan * a) / 0.56);
    const voo = Math.sin(s * Math.PI) * (i === 4 ? 0 : 1);
    const desl = alto || api.centro ? 0 : dist * tan * a * 0.38;
    px += (mx - px) * Math.min(1, dt * 3); py += (my - py) * Math.min(1, dt * 3);
    const cx = lerp(X(i), X(j), s) - desl, d = dist + voo * 2.2;
    const altura = q(2);
    cam.position.set(cx + px * 0.9, (alto ? 1.5 : 0.95) + voo * 0.7 - py * 0.35 + (1 - sai(abertura)) * 0.5, d);
    cam.lookAt(cx + px * 0.25, alto ? altura - 0.42 * d * tan : altura + 0.28, 0);

    // hora do dia
    const h = clamp(S <= 3 ? S * 0.68 : 2.04 + (S - 3) * 0.96, 0, 3), hi = Math.min(2, Math.floor(h)), hf = h - hi, A = HORAS[hi], B = HORAS[hi + 1];
    uCeu.zen.value.lerpColors(A[0], B[0], hf); uCeu.mei.value.lerpColors(A[1], B[1], hf); uCeu.hor.value.lerpColors(A[2], B[2], hf);
    uCeu.noite.value = lerp(A[5], B[5], hf); uCeu.brilho.value = lerp(A[6], B[6], hf); uCeu.t.value = tempo;
    const el = lerp(A[4], B[4], hf); uCeu.sol.value.set(alto ? 0.12 : 0.27, el, -1).normalize();
    cena.fog.color.copy(uCeu.hor.value);
    const ag = agua.material.uniforms; ag.waterColor.value.lerpColors(A[3], B[3], hf); ag.sunDirection.value.set(uCeu.sol.value.x, Math.max(0.03, el), -1).normalize();
    ag.sunColor.value.copy(c1.set('#ffd9ad')).multiplyScalar(uCeu.brilho.value * 0.8); ag.time.value = tempo * 0.42;
    ceu.position.set(cx, 0, 0); agua.position.set(cx, 0, -200);
    const dia = clamp(S / 4.5, 0, 1); cena.environmentIntensity = lerp(0.85, 1.35, dia);
    frente.position.set(cx - 4, 6, 9); frente.target.position.set(cx, 1.5, 0); frente.intensity = lerp(3.1, 2.4, dia);
    contra.position.set(cx + 6, 2.2, -8); contra.target.position.set(cx + desl, 1.8, 0); contra.intensity = uCeu.brilho.value * 4;

    // visibilidade: só as estações vizinhas
    est.forEach((g, k) => { g.visible = Math.abs(Math.min(S, 4) - k) < 1; });
    const sobe = (k) => smoothstep(1 - Math.abs(clamp(S, 0, 4) - k), 0.15, 0.95); // emerge da água
    const balanco = (n) => (calmo ? 0 : Math.sin(tempo * 0.8 + n * 1.7) * 0.035);

    // giro do arraste: tem inércia e sempre volta para a frente, em qualquer estação
    if (!arr) { gx += vx; vx *= Math.pow(0.02, dt); if (Math.abs(vx) < 0.01) { gx = Math.atan2(Math.sin(gx), Math.cos(gx)); gx *= Math.pow(0.12, dt); } gy *= Math.pow(0.15, dt); }

    if (est[0].visible) {
      const y0 = alto ? 2.0 : 2.0, ab = abertura;
      logo.position.y = y0 + balanco(0) - (1 - sobe(0)) * 0.5; logo.scale.setScalar(1);
      logo.rotation.set(gy + py * 0.12, (calmo ? -0.2 : -0.16 + Math.sin(tempo * 0.45) * 0.17) + gx + px * 0.45 + S * 0.9, 0);
      for (const [m, at] of [[J, 0.12], [F, 0.24]]) { const e = sai((ab - at) / 0.42); m.position.x = -(1 - e) * 11; m.scale.x = 1 + (1 - e) * 5; m.visible = ab > at; }
      const an = sai((ab - 0.02) / 0.7); anel.geometry.setDrawRange(0, Math.floor(an * SEG) * LADO * 6);
      const ang = ab < 1 ? 0.12 + an * 6.2 : calmo ? 2.05 : 0.12 + ((tempo - tFim) * 0.55) % 6.28318 + 6.2;
      if (ab < 1) tFim = tempo;
      orb(ang, estrela.position); estrela.material.rotation = tempo * 0.12; estrela.scale.setScalar(1.35 + Math.sin(tempo * 2.3) * 0.1 + (1 - ab) * 1.1);
      rastro.forEach((r, n) => { r.visible = !calmo; orb(ang - (n + 1) * 0.035 * (ab < 1 ? 1.8 : 1), r.position); });
    }
    [p1, p2, p3].forEach((g, n) => { const k = n + 1; if (!est[k].visible) return; const lado = S - k; est[k].rotation.y = gx * clamp(1 - Math.abs(lado) * 2, 0, 1);
      g.forEach((o, m) => { const c = o.userData.casa, e = clamp(sobe(k) * (1 + g.length * 0.12) - m * 0.12, 0, 1); o.position.set(c.x, 1.85 + c.y + balanco(m + k) - (1 - e * e * (3 - 2 * e)) * 4.4, c.z); o.rotation.y = o.userData.ry + lado * 0.8 + px * 0.22; o.rotation.x = (1 - e) * -0.5; }); });

    if (est[4].visible) {
      const c5 = smoothstep(S, 4.05, 4.95), ex = smoothstep(S < 4 ? 0 : S > 4 ? 1 : L, 0, 0.16) * (1 - c5), e4 = sobe(4), u = ex;
      const passo = clamp(((S > 4 ? 1 : L) - 0.12) / 0.88 * 4, 0, 3.999), foco = Math.floor(passo); api.foco = S >= 3.9 && S < 4.6 ? foco : -1;
      const gir = (1 - u) * (1 - c5 * 0) ;
      seu.position.set(lerp(0, -1.2, c5) * (alto ? 0.75 : 1), 1.75 + balanco(5) - (1 - e4) * 4.4 + (alto ? c5 * 0.36 : 0) + u * (alto ? -0.05 : 0.1), lerp(0, 0.35, c5));
      seu.scale.setScalar(lerp(1.06, alto ? 0.84 : 1.02, c5) * lerp(1, alto ? 0.8 : 0.95, u));
      meu.rotation.set(-0.98 * u, 0, 0); meu.rotation.z = 0.62 * u; seu.rotation.y = (0.28 - 0.1 * c5) * gir + px * 0.35 + (c5 > 0.5 ? gx : 0) + (calmo ? 0 : giro * giro * 6.28318); giro = Math.max(0, giro - dt / 0.9);
      const { corpo: co, tela: te } = meu.userData; co.position.z = -1.12 * u; te.position.z = 0.052 + 1.06 * u; 
      const zs = [0.5, -0.12, -0.72];
      const op = (n) => lerp(1, foco === n ? 1 : 0.34, u);
      matApp.uniforms.op.value = op(0); te.position.x = 0; 
      camadas.forEach((m, n) => { m.visible = u > 0.01; m.position.z = zs[n] * u; const o = op(n + 1); m.material.opacity = o * Math.min(1, u * 4); m.userData.aro.material.opacity = o * 0.9; });
      pulso.visible = u > 0.5; const alvoZ = [1.12, ...zs][foco], antes = [1.12, ...zs][Math.max(0, foco - 1)], pf = smoothstep(passo - foco, 0, 0.45);
      pulso.position.set(0.1, 0.05, lerp(antes, alvoZ, pf) + 0.08); pulso.scale.setScalar(0.75 + Math.sin(tempo * 5) * 0.1);
      jan.visible = c5 > 0.01; const cj = jan.userData.casa, ej = c5 * c5 * (3 - 2 * c5); jan.position.set(cj.x * (alto ? 0.7 : 1), 1.75 + (alto ? 0.55 : cj.y) - (1 - ej) * 4.2 + balanco(8), cj.z); jan.rotation.y = -0.2 + px * 0.25; jan.scale.setScalar(alto ? 0.76 : 1);
      if (alvoK && kApp < 1) kApp = calmo ? 1 : Math.min(1, kApp + dt / 1.5); if (!alvoK && kApp > 0) kApp = Math.max(0, kApp - dt / 0.8);
      matApp.uniforms.k.value = S < 4.4 ? 1 : kApp;
      if (S > 4.8 && !api.viu) { api.viu = true; kApp = 0; alvoK = 1; }
      pop *= Math.pow(0.004, dt); seu.scale.multiplyScalar(1 + pop * 0.05);
    }

    // riscos quando a página corre
    const vr = calmo ? 0 : clamp(Math.abs(vel) * 0.9, 0, 1) + (1 - abertura) * 0.9; riscos.material.opacity = Math.min(0.75, vr * 0.7); riscos.visible = vr > 0.02;
    if (riscos.visible) { dR.forEach(([a0, y, z, v0, c], n) => { const x = ((a0 + tempo * v0 * 0.5) % 1) * 26 - 13; mR.makeScale(c * (0.4 + vr), 1, 1).setPosition(cx + x, y, z); riscos.setMatrixAt(n, mR); }); riscos.instanceMatrix.needsUpdate = true; }
    renderer.render(cena, cam);
  }
  let tFim = 0;

  // a placa pode reiniciar (troca de driver, notebook que dorme): espera voltar; se não voltar, usa a versão com fotos
  let perdido = 0;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); viva = false; cancelAnimationFrame(rodando); rodando = 0; perdido = setTimeout(() => op.aoFalhar?.('contexto perdido'), 6000); });
  canvas.addEventListener('webglcontextrestored', () => { clearTimeout(perdido); perdido = 0; setTimeout(() => { pintaTudo(); acorda(); }, 0); });
  let ultimo = 0, conta = 0, soma = 0, viva = true, rodando = 0, lentas = 0; const inicio = performance.now();
  function laco(t) {
    rodando = 0; if (!viva) return; const dt = Math.min(0.05, (t - ultimo) / 1000 || 0.016), bruto = t - ultimo; ultimo = t;
    const [S, L] = posicao(scrollY), k = calmo ? 1 : 1 - Math.exp(-dt * 6), antes = Sx; Sx += (S - Sx) * k; Lx += (L - Lx) * k; if (Math.abs(S - Sx) < 0.0005) Sx = S;
    vel += ((Sx - antes) / Math.max(dt, 0.001) - vel) * 0.2; pinta(Sx, Lx, dt); op.aoMudar?.(Sx, api.foco);
    if (bruto < 1000 && t - inicio > 4000) { soma += bruto; if (++conta >= 60 || soma > 2500) { lentas = soma / conta > (fraca ? 45 : 20) ? lentas + 1 : 0; if (lentas === 2) { lentas = 0; if (dpr > piso) { dpr = Math.max(piso, dpr * 0.85); mede(); } else economia = true; } soma = conta = 0; } }
    rodando = requestAnimationFrame(laco);
  }
  const acorda = () => { if (perdido) return; if (window.__teste) { canvas.style.visibility = scrollY < fim ? "" : "hidden"; return; } const v = !document.hidden && scrollY < fim; if (v && !rodando) { viva = true; ultimo = performance.now(); conta = soma = 0; rodando = requestAnimationFrame(laco); } viva = v; canvas.style.visibility = scrollY < fim ? '' : 'hidden'; };
  addEventListener('scroll', acorda, { passive: true }); document.addEventListener('visibilitychange', acorda); addEventListener('pageshow', acorda);
  let larg = innerWidth; addEventListener('resize', () => { if (leve && innerWidth === larg) { return; } larg = innerWidth; mede(); });
  new ResizeObserver(() => mede()).observe(document.querySelector('main'));

  const api = {
    foco: -1, viu: false, centro: 0,
    atualiza(comRabisco) { pintaTudo(); pop = 1; if (comRabisco) { giro = 1; kApp = 0; alvoK = 1; } },
    rabisco(liga) { alvoK = liga ? 0 : 1; },
    irPara(n) { const [a, b] = faixas[ordem.indexOf(4)]; scrollTo({ top: a + (b - a) * (0.12 + ((n + 0.5) / 4) * 0.88), behavior: calmo ? 'auto' : 'smooth' }); },
    economiza(v) { economia = v; },
    teste(S, L, t, k = 1) { viva = false; cancelAnimationFrame(rodando); if (canvas.dataset.pronta !== innerWidth + 'x' + innerHeight) { mede(); canvas.dataset.pronta = innerWidth + 'x' + innerHeight; } tempo = t ?? 8; tFim = 2.6; abertura = 1; if (S >= 5) { api.viu = true; kApp = k; alvoK = 1; } pinta(S, L, 0.0001); },
    gira(v) { gx = v; vx = 0; for (let i = 0; i < 180; i++) pinta(5, 0.5, 1 / 60); return +gx.toFixed(3); },
    abre(a) { viva = false; cancelAnimationFrame(rodando); mede(); abertura = a; tempo = a * 2.6; pinta(0, 0, 0.0001); },
    pronto: () => new Promise((r) => { THREE.DefaultLoadingManager.onLoad = r; }),
  };
  mede(); acorda();
  return api;
}
