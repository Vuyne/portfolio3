/* ================================================================
   AVATAR 3D — cô gái kiểu búp bê: tóc bob trắng, kính râm trên đầu,
   áo hai dây xanh, cầm laptop. Đầu + mắt nhìn theo con trỏ chuột,
   màn hình laptop tự gõ code.
   Cần three.js (load trong index.html trước file này)
   ✏️ SỬA màu trong CONFIG, SỬA chữ trên màn hình trong SCREEN_CODE
================================================================ */
(function () {
  const CONFIG = {
    skin:     0xf1d6cb,  // Da sứ
    blush:    0xeeaaa6,  // Má + chóp mũi hồng
    lidTint:  0xf0d2c8,  // Phấn mắt
    lips:     0xd49a8c,  // Môi
    freckles: 0xc49482,  // Tàn nhang
    bandaid:  0xd8b08a,  // Băng cá nhân
    hair:     0x1b181c,  // Tóc đen
    brows:    0x2a2224,  // Lông mày
    iris:     0x5b3a26,  // Tròng mắt (nâu)
    sclera:   0xf8f4f2,  // Lòng trắng
    lash:     0x1c1719,  // Lông mi
    lens:     0x3b2f3d,  // Mắt kính
    metal:    0xc9c9cf,  // Gọng kính
    top:      0x9fbbe2,  // Áo hai dây
    pants:    0xf3f1ed,  // Quần trắng
    laptop:   0xdfe1e8,  // Vỏ laptop
    bezel:    0x1b1b1e,  // Viền màn hình
  };

  // Nội dung màn hình laptop (tự gõ từng chữ)
  const SCREEN_CODE = [
    [['const ', 'k'], ['vy', 'v'], [' = {', 'p']],
    [['  role', 'a'], [': ', 'p'], ['"Engineer + Creative"', 's'], [',', 'p']],
    [['  based', 'a'], [': ', 'p'], ['"Winter Park, FL"', 's'], [',', 'p']],
    [['  loves', 'a'], [': [', 'p'], ['"AI"', 's'], [', ', 'p'], ['"XR"', 's'], [', ', 'p'], ['"Robots"', 's'], [', ', 'p'], ['"Art"', 's'], ['],', 'p']],
    [['  coffee', 'a'], [': ', 'p'], ['Infinity', 'k'], [',', 'p']],
    [['};', 'p']],
    [],
    [['vy', 'v'], ['.', 'p'], ['build', 'f'], ['(', 'p'], ['"something rare"', 's'], [');', 'p']],
  ];

  const container = document.getElementById('avatar3d');
  if (!container || !window.THREE) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) {
    container.remove(); // Máy không hỗ trợ WebGL → ẩn đi
    return;
  }
  THREE.ColorManagement.legacyMode = false;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const V = function (x, y, z) { return new THREE.Vector3(x, y, z); };

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const CAM_Z = 6.0;
  camera.position.set(0, 1.9, CAM_Z);
  camera.lookAt(0, 1.22, 0);

  /* ================================================================
     ÁNH SÁNG — studio mềm, sáng
  ================================================================ */
  scene.add(new THREE.HemisphereLight(0xfff7f3, 0x8a7d78, 0.9));

  const key = new THREE.DirectionalLight(0xfff3ec, 1.05);
  key.position.set(1.4, 3.4, 6);
  key.target.position.set(0, 1.3, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -1.6;
  key.shadow.camera.right = 1.6;
  key.shadow.camera.top = 1.9;
  key.shadow.camera.bottom = -1.4;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 14;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key, key.target);

  const fill = new THREE.DirectionalLight(0xe4e9ff, 0.35);
  fill.position.set(-4, 1.5, 3);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xffffff, 0.7);
  rim.position.set(-1.5, 3, -4);
  scene.add(rim);

  /* ── Texture sọc dọc: sợi tóc + vải gân ── */
  function stripeTexture(lo, hi, repeat) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 4;
    const ctx = c.getContext('2d');
    let v = 0.5;
    for (let x = 0; x < 256; x++) {
      v += (Math.random() - 0.5) * 0.5;
      v = Math.max(0, Math.min(1, v));
      const g = Math.round(255 * (lo + (hi - lo) * v));
      ctx.fillStyle = 'rgb(' + g + ',' + g + ',' + g + ')';
      ctx.fillRect(x, 0, 1, 4);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, 1);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* ── Vật liệu ── */
  function mat(color, rough, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({ color: color, roughness: rough }, extra || {}));
  }
  const M = {
    skin:    mat(CONFIG.skin, 0.6),
    lidSkin: mat(CONFIG.lidTint, 0.6),
    hair:    mat(CONFIG.hair, 0.5, { side: THREE.DoubleSide, map: stripeTexture(0.7, 1, 14), roughness: 0.62 }),
    brows:   mat(CONFIG.brows, 0.8),
    lips:    mat(CONFIG.lips, 0.3),
    sclera:  mat(CONFIG.sclera, 0.25),
    iris:    mat(CONFIG.iris, 0.12),
    pupil:   mat(0x1a1214, 0.1),
    lash:    mat(CONFIG.lash, 0.6),
    freckle: mat(CONFIG.freckles, 0.8),
    bandaid: mat(CONFIG.bandaid, 0.7),
    lens:    new THREE.MeshPhysicalMaterial({ color: CONFIG.lens, roughness: 0.08, metalness: 0.4, clearcoat: 1 }),
    metal:   mat(CONFIG.metal, 0.25, { metalness: 0.9 }),
    top:     mat(CONFIG.top, 0.85, { map: stripeTexture(0.86, 1, 40) }),
    pants:   mat(CONFIG.pants, 0.85),
    laptop:  mat(CONFIG.laptop, 0.35, { metalness: 0.35 }),
    bezel:   mat(CONFIG.bezel, 0.4),
    shine:   new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };

  function mesh(geo, material) {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  // Capsule nối 2 điểm (tay, ngón tay, gọng kính)
  function limb(a, b, r, material) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = mesh(new THREE.CapsuleGeometry(r, Math.max(len - r * 0.2, 0.001), 6, 16), material);
    m.position.copy(a).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.normalize());
    return m;
  }

  function lathe(profile, segs, phiStart, phiLength, material) {
    return mesh(new THREE.LatheGeometry(
      profile.map(function (p) { return new THREE.Vector2(p[0], p[1]); }),
      segs, phiStart || 0, phiLength || Math.PI * 2
    ), material);
  }

  function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    return { tex: tex, ctx: ctx };
  }

  /* ================================================================
     CƠ THỂ
  ================================================================ */
  const root = new THREE.Group();
  scene.add(root);
  const body = new THREE.Group(); // gốc ở eo
  root.add(body);

  // Thân (da) — dáng mảnh kiểu búp bê
  const TORSO = [
    [0.25, -0.9], [0.26, -0.3], [0.25, 0.1], [0.29, 0.4], [0.34, 0.62],
    [0.39, 0.8], [0.41, 0.88], [0.36, 0.96], [0.22, 1.02], [0.09, 1.06],
  ];
  const torso = lathe(TORSO, 56, 0, 0, M.skin);
  torso.scale.set(1.3, 1, 0.62);
  body.add(torso);

  // Áo hai dây: lớp ngoài, cổ chữ V
  const camiGeo = new THREE.LatheGeometry(
    [[0.268, 0.1], [0.3, 0.4], [0.348, 0.62], [0.39, 0.8], [0.405, 0.86]].map(function (p) {
      return new THREE.Vector2(p[0], p[1]);
    }), 64
  );
  const cp = camiGeo.attributes.position;
  for (let i = 0; i < cp.count; i++) {
    if (cp.getY(i) > 0.85) {
      const front = Math.max(0, cp.getZ(i) / 0.405); // 1 = chính giữa phía trước
      cp.setY(i, cp.getY(i) - 0.14 * Math.pow(front, 6));
    }
  }
  camiGeo.computeVertexNormals();
  const cami = mesh(camiGeo, Object.assign(M.top, { side: THREE.DoubleSide }));
  cami.scale.set(1.3, 1, 0.64);
  body.add(cami);

  // Dây áo
  [-1, 1].forEach(function (s) {
    const strap = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        V(0.24 * s, 0.84, 0.265), V(0.29 * s, 0.95, 0.2), V(0.31 * s, 1.035, 0.0),
        V(0.3 * s, 0.95, -0.2), V(0.25 * s, 0.84, -0.265),
      ]), 32, 0.011, 8), M.top
    );
    strap.castShadow = true;
    body.add(strap);
  });

  // Quần trắng cạp cao + thắt lưng
  const pants = lathe([[0.29, -0.9], [0.3, -0.3], [0.285, 0.0], [0.275, 0.12]], 48, 0, 0, M.pants);
  pants.scale.set(1.3, 1, 0.64);
  body.add(pants);
  const belt = mesh(new THREE.CylinderGeometry(0.285, 0.29, 0.06, 48, 1, true), mat(0xe9e6e0, 0.8, { side: THREE.DoubleSide }));
  belt.scale.set(1.32, 1, 0.66);
  belt.position.y = 0.03;
  body.add(belt);

  // Vai + cổ dài
  [-1, 1].forEach(function (s) {
    const sh = mesh(new THREE.SphereGeometry(0.1, 24, 16), M.skin);
    sh.position.set(0.47 * s, 0.86, 0);
    body.add(sh);
  });
  const neck = mesh(new THREE.CylinderGeometry(0.105, 0.115, 0.34, 24), M.skin);
  neck.position.y = 1.16;
  body.add(neck);

  /* ================================================================
     ĐẦU
  ================================================================ */
  const head = new THREE.Group();
  head.position.y = 1.22;
  body.add(head);
  const HC = V(0, 0.45, 0); // tâm đầu

  // Mặt: má đầy, cằm nhỏ, má + chóp mũi hồng bằng màu đỉnh
  const faceGeo = new THREE.SphereGeometry(0.5, 72, 56);
  const fp = faceGeo.attributes.position;
  const skinC = new THREE.Color(CONFIG.skin), blushC = new THREE.Color(CONFIG.blush);
  const cols = [];
  for (let i = 0; i < fp.count; i++) {
    let x = fp.getX(i) * 0.96, y = fp.getY(i) * 1.02, z = fp.getZ(i) * 0.9;
    if (y < 0) {
      const t = -y / 0.51;
      x *= 1 - 0.42 * t * t;
      z *= 1 - 0.2 * t * t;
    }
    fp.setXYZ(i, x, y, z);
    let f = 0;
    if (z > 0) {
      f += Math.exp(-(Math.pow(Math.abs(x) - 0.24, 2) + Math.pow(y + 0.11, 2)) / 0.012) * 0.55;
      f += Math.exp(-(x * x + Math.pow(y + 0.15, 2)) / 0.003) * 0.5; // chóp mũi
    }
    const c = skinC.clone().lerp(blushC, Math.min(f, 0.7));
    cols.push(c.r, c.g, c.b);
  }
  faceGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  faceGeo.computeVertexNormals();
  const face = mesh(faceGeo, mat(0xffffff, 0.6, { vertexColors: true }));
  face.position.copy(HC);
  head.add(face);

  root.updateMatrixWorld(true);
  const ray = new THREE.Raycaster();
  function surf(x, y) {
    ray.set(head.localToWorld(V(x, y, 3)), V(0, 0, -1));
    const hit = ray.intersectObject(face, false)[0];
    return hit ? head.worldToLocal(hit.point.clone()).z : 0.3;
  }

  /* ── Mắt lim dim + mi dài ── */
  const eyeBalls = [], lids = [];
  [-1, 1].forEach(function (s) {
    const ex = 0.185 * s, ey = 0.4;
    const socket = new THREE.Group();
    socket.position.set(ex, ey, surf(ex, ey) - 0.07);
    socket.rotation.set(0, 0.2 * s, -0.1 * s); // đuôi mắt hơi xếch
    socket.scale.set(1.22, 1.0, 1);
    head.add(socket);

    const ball = new THREE.Group();
    socket.add(ball);
    ball.add(mesh(new THREE.SphereGeometry(0.105, 40, 28), M.sclera));
    const iris = mesh(new THREE.SphereGeometry(0.1065, 40, 10, 0, Math.PI * 2, 0, 0.55), M.iris);
    iris.rotation.x = Math.PI / 2;
    ball.add(iris);
    const pupil = mesh(new THREE.SphereGeometry(0.1075, 32, 6, 0, Math.PI * 2, 0, 0.22), M.pupil);
    pupil.rotation.x = Math.PI / 2;
    ball.add(pupil);
    eyeBalls.push(ball);

    const sh1 = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 8), M.shine);
    sh1.position.set(0.03, -0.005, 0.102);
    socket.add(sh1);

    // Mí trên (nặng, che nửa mắt) + hàng mi
    const lid = new THREE.Group();
    socket.add(lid);
    lid.add(mesh(new THREE.SphereGeometry(0.109, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.lidSkin));
    const lashLine = mesh(new THREE.TorusGeometry(0.11, 0.0065, 8, 40, Math.PI * 0.8), M.lash);
    lashLine.rotation.set(Math.PI / 2, 0, s > 0 ? 0 : Math.PI * 0.2);
    lid.add(lashLine);
    for (let k = 0; k < 8; k++) {
      const a = 0.15 + k * 0.13; // từ đuôi mắt vào giữa
      const base = V(s * Math.cos(a) * 0.11, 0, Math.sin(a) * 0.11);
      const len = 0.045 - k * 0.003;
      const dir = V(s * Math.cos(a) * 1.1, 0.3, Math.sin(a) * 0.55).normalize();
      lid.add(limb(base, base.clone().addScaledVector(dir, len), 0.0028, M.lash));
    }
    lids.push(lid);


    // Lông mày mảnh, sáng màu (gần như bị mái che)
    const brow = mesh(new THREE.TorusGeometry(0.15, 0.01, 8, 30, 0.75), M.brows);
    brow.rotation.z = Math.PI / 2 - 0.37 - 0.12 * s;
    brow.position.set(ex, 0.555 - 0.15, surf(ex, 0.555) - 0.012);
    brow.scale.z = 0.5;
    head.add(brow);
  });

  /* ── Mũi + băng cá nhân ── */
  const noseZ = surf(0, 0.3);
  const nose = mesh(new THREE.SphereGeometry(0.042, 24, 16), M.skin);
  nose.scale.set(1.1, 0.85, 0.9);
  nose.position.set(0, 0.29, noseZ - 0.012);
  head.add(nose);

  const band = mesh(new THREE.TorusGeometry(0.056, 0.01, 10, 40, Math.PI), M.bandaid);
  band.rotation.x = Math.PI / 2;
  band.scale.set(1.3, 1, 2.0);
  band.position.set(0, 0.33, surf(0, 0.33) - 0.05);
  head.add(band);

  /* ── Tàn nhang ── */
  let seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  for (let i = 0; i < 22; i++) {
    const x = (rnd() - 0.5) * 0.56, y = 0.25 + rnd() * 0.1;
    if (Math.abs(x) < 0.06 && y > 0.27) continue; // chừa chỗ băng cá nhân
    const d = mesh(new THREE.SphereGeometry(0.0055 + rnd() * 0.004, 8, 6), M.freckle);
    d.scale.z = 0.3;
    d.position.set(x, y, surf(x, y) - 0.0005);
    d.lookAt(head.localToWorld(V(x * 3, y, 3)));
    head.add(d);
  }

  /* ── Môi chu ── */
  const lipU = mesh(new THREE.SphereGeometry(0.048, 28, 16), M.lips);
  lipU.scale.set(1.05, 0.55, 0.9);
  lipU.position.set(0, 0.198, surf(0, 0.198) - 0.008);
  head.add(lipU);
  const lipL = mesh(new THREE.SphereGeometry(0.05, 28, 16), M.lips);
  lipL.scale.set(0.95, 0.62, 0.95);
  lipL.position.set(0, 0.158, surf(0, 0.158) - 0.01);
  head.add(lipL);

  /* ── Tai (lộ ra dưới tóc) ── */
  [-1, 1].forEach(function (s) {
    const ear = mesh(new THREE.SphereGeometry(0.1, 24, 16), M.skin);
    ear.scale.set(0.38, 1, 0.66);
    ear.position.set(0.555 * s, 0.4, 0.0);
    ear.rotation.y = -0.35 * s;
    head.add(ear);
  });

  /* ── Tóc bob + mái bằng ── */
  const bob = lathe([
    [0.01, 1.03], [0.22, 1.01], [0.4, 0.93], [0.52, 0.78], [0.565, 0.6], [0.575, 0.4],
    [0.58, 0.2], [0.585, 0.0], [0.595, -0.14], [0.61, -0.25], [0.585, -0.285], [0.545, -0.255],
    [0.525, -0.1],
  ], 80, 0.8, Math.PI * 2 - 1.6, M.hair);
  bob.scale.z = 0.96;
  bob.position.z = -0.02;
  head.add(bob);

  const bangs = mesh(
    new THREE.SphereGeometry(0.525, 80, 30, Math.PI / 2 - 1.2, 2.4, 0, 1.39),
    M.hair
  );
  bangs.position.set(0, 0.47, 0.02);
  head.add(bangs);

  /* ── Kính râm gài trên đầu ── */
  const glasses = new THREE.Group();
  glasses.position.set(0, 0.99, 0.2);
  glasses.rotation.x = -1.0;
  head.add(glasses);
  [-1, 1].forEach(function (s) {
    const lens = mesh(new THREE.SphereGeometry(0.13, 36, 18), M.lens);
    lens.scale.set(1.2, 0.95, 0.12);
    lens.position.set(0.17 * s, 0, 0);
    glasses.add(lens);
    const rimR = mesh(new THREE.TorusGeometry(0.13, 0.008, 8, 56), M.metal);
    rimR.scale.set(1.2, 0.95, 1);
    rimR.position.set(0.17 * s, 0, 0);
    glasses.add(rimR);
    glasses.add(limb(V(0.32 * s, 0.05, 0), V(0.4 * s, 0.02, -0.5), 0.007, M.metal));
  });
  glasses.add(limb(V(-0.05, 0.085, 0), V(0.05, 0.085, 0), 0.007, M.metal));
  glasses.add(limb(V(-0.045, 0.04, 0.01), V(0.045, 0.04, 0.01), 0.006, M.metal));

  head.scale.setScalar(1.06);

  /* ================================================================
     LAPTOP — màn hình quay ra ngoài
  ================================================================ */
  const laptop = new THREE.Group();
  laptop.position.set(0, 0.1, 0.58);
  laptop.rotation.x = 0.3;
  laptop.scale.setScalar(0.82);
  body.add(laptop);

  laptop.add(mesh(new THREE.BoxGeometry(1.0, 0.045, 0.66), M.laptop));

  const kb = canvasTexture(1024, 680, function (ctx, w, h) {
    ctx.fillStyle = '#d3d6df';
    ctx.fillRect(0, 0, w, h);
    const cols = 14, rows = 5, kw = 62, gap = 8, x0 = (w - cols * (kw + gap)) / 2, y0 = 40;
    ctx.fillStyle = '#f1f2f6';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) ctx.fillRect(x0 + c * (kw + gap), y0 + r * (kw + gap), kw, kw);
    }
    ctx.fillRect(x0 + 3 * (kw + gap), y0 + 5 * (kw + gap), 8 * (kw + gap) - gap, kw * 0.8);
    ctx.fillStyle = '#c8ccd6';
    ctx.fillRect(w / 2 - 170, 470, 340, 190);
  });
  const kbPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.64), mat(0xffffff, 0.5, { map: kb.tex }));
  kbPlane.rotation.x = -Math.PI / 2;
  kbPlane.position.y = 0.0232;
  kbPlane.receiveShadow = true;
  laptop.add(kbPlane);

  const hinge = new THREE.Group();
  hinge.position.set(0, 0.022, -0.33);
  hinge.rotation.x = -0.2;
  laptop.add(hinge);
  const lid = mesh(new THREE.BoxGeometry(1.0, 0.64, 0.028), M.laptop);
  lid.position.set(0, 0.32, -0.014);
  hinge.add(lid);
  const bezel = mesh(new THREE.PlaneGeometry(0.97, 0.61), M.bezel);
  bezel.position.set(0, 0.32, 0.0005);
  hinge.add(bezel);

  // Màn hình tự gõ code
  const scr = canvasTexture(1024, 620, function () {});
  const COLORS = { k: '#c4392b', v: '#1a1714', p: '#8a7f72', a: '#3d5a80', s: '#4f7a4a', f: '#b0602a' };
  const totalChars = SCREEN_CODE.reduce(function (n, line) {
    return n + line.reduce(function (m, seg) { return m + seg[0].length; }, 0) + 1;
  }, 0);
  function drawScreen(shown, caretOn) {
    const ctx = scr.ctx, w = 1024;
    ctx.fillStyle = '#fbf8f3';
    ctx.fillRect(0, 0, w, 620);
    ctx.fillStyle = '#efe8dc';
    ctx.fillRect(0, 0, w, 56);
    ['#e0685a', '#e8b84a', '#6dbb6a'].forEach(function (c, i) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(34 + i * 30, 28, 9, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = '#8a7f72';
    ctx.font = '22px "Space Mono", monospace';
    ctx.fillText('vylo.js', 140, 36);

    ctx.font = '27px "Space Mono", monospace';
    let left = shown, cx = 40, cy = 110;
    for (let li = 0; li < SCREEN_CODE.length && left >= 0; li++) {
      cx = 40;
      ctx.fillStyle = '#c9bfb0';
      ctx.fillText(String(li + 1), 6, cy);
      for (let si = 0; si < SCREEN_CODE[li].length && left > 0; si++) {
        const seg = SCREEN_CODE[li][si];
        const txt = seg[0].slice(0, left);
        left -= txt.length;
        ctx.fillStyle = COLORS[seg[1]];
        ctx.fillText(txt, cx, cy);
        cx += ctx.measureText(txt).width;
      }
      if (left > 0) { left--; cy += 58; }
    }
    if (caretOn) {
      ctx.fillStyle = '#c4392b';
      ctx.fillRect(cx + 2, cy - 26, 14, 32);
    }
    scr.tex.needsUpdate = true;
  }
  drawScreen(0, true);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.545),
    new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false })
  );
  screen.position.set(0, 0.33, 0.001);
  hinge.add(screen);

  /* ── Tay trần mảnh + bàn tay đỡ 2 góc laptop ── */
  root.updateMatrixWorld(true);
  function lapToBody(x, y, z) { return body.worldToLocal(laptop.localToWorld(V(x, y, z))); }
  [-1, 1].forEach(function (s) {
    const S = V(0.48 * s, 0.84, 0);
    const E = V(0.6 * s, 0.3, 0.16);
    const Wr = lapToBody(0.5 * s, -0.07, 0.12);
    body.add(limb(S, E, 0.075, M.skin));
    body.add(limb(E, Wr, 0.064, M.skin));

    const palm = mesh(new THREE.SphereGeometry(0.08, 24, 16), M.skin);
    palm.scale.set(1.1, 0.48, 1.3);
    palm.position.set(0.42 * s, -0.062, 0.17);
    laptop.add(palm);
    for (let f = 0; f < 4; f++) {
      const z = 0.085 + f * 0.048;
      laptop.add(limb(V(0.38 * s, -0.058, z), V(0.3 * s, -0.044, z + 0.015), 0.02, M.skin));
    }
    laptop.add(limb(V(0.46 * s, 0.0, 0.2), V(0.42 * s, 0.045, 0.3), 0.022, M.skin));
  });

  /* ================================================================
     THEO CON TRỎ
  ================================================================ */
  const target = { x: 0, y: 0 };
  const look   = { x: 0, y: 0 };
  let lastMove = -1e9;

  window.addEventListener('pointermove', function (e) {
    const r  = container.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.3; // ngang tầm mặt
    target.x = Math.max(-1, Math.min(1, (e.clientX - cx) / (window.innerWidth * 0.5)));
    target.y = Math.max(-1, Math.min(1, (e.clientY - cy) / (window.innerHeight * 0.5)));
    lastMove = performance.now();
  }, { passive: true });

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 0.62 ? CAM_Z * (0.62 / camera.aspect) : CAM_Z;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  let visible = true;
  new IntersectionObserver(function (entries) {
    visible = entries[0].isIntersecting;
  }).observe(container);

  /* ── Vòng lặp ── */
  const clock = new THREE.Clock();
  let nextBlink = 2, blinkStart = -1;
  let typed = -1, caret = null;

  function animate() {
    requestAnimationFrame(animate);
    if (!visible) return;
    const t = clock.getElapsedTime();

    if (performance.now() - lastMove > 4000) {
      target.x = Math.sin(t * 0.45) * 0.5;
      target.y = Math.sin(t * 0.33) * 0.2 - 0.05;
    }
    look.x += (target.x - look.x) * 0.07;
    look.y += (target.y - look.y) * 0.07;

    body.rotation.y = look.x * 0.1;
    head.rotation.y = look.x * 0.36;
    head.rotation.x = look.y * 0.16;
    head.rotation.z = -0.06 - look.x * 0.05 + Math.sin(t * 1.1) * 0.012; // nghiêng đầu nhẹ
    eyeBalls.forEach(function (b) {
      b.rotation.y = look.x * 0.4;
      b.rotation.x = look.y * 0.25;
    });

    const breath = Math.sin(t * 1.8);
    torso.scale.y = 1 + breath * 0.006;
    root.position.y = breath * 0.006;

    // Chớp mắt — mí nặng, mắt lim dim
    if (t > nextBlink) { blinkStart = t; nextBlink = t + 2.5 + Math.random() * 3; }
    const b = (t - blinkStart) / 0.18;
    const close = b >= 0 && b < 1 ? Math.sin(b * Math.PI) : 0;
    const lidAngle = 0.02 + close * 1.5 + Math.max(0, look.y) * 0.25 - Math.max(0, -look.y) * 0.25;
    lids.forEach(function (l) { l.rotation.x = lidAngle; });

    // Màn hình gõ chữ: gõ hết → dừng 3s → gõ lại
    const cycle = totalChars / 22 + 3;
    const shown = Math.min(totalChars, Math.floor((t % cycle) * 22));
    const caretOn = Math.floor(t * 2.2) % 2 === 0;
    if (shown !== typed || caretOn !== caret) {
      typed = shown; caret = caretOn;
      drawScreen(shown, caretOn);
    }

    renderer.render(scene, camera);
  }

  // Đợi font tải xong để chữ trên màn hình đúng font
  if (document.fonts) document.fonts.ready.then(function () { typed = -1; });

  animate();
})();
