import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

// ============================================================
// ELEMENTLAR
// ============================================================
const area = document.getElementById("gameArea");
const loading = document.getElementById("loading");
const errorBox = document.getElementById("errorBox");

function showError(message) {
  loading.style.display = "none";
  errorBox.classList.remove("hidden");
  errorBox.textContent = message;
}

try {
  // ============================================================
  // SAHNA
  // ============================================================
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xb6d2e2);
  scene.fog = new THREE.Fog(0xb6d2e2, 45, 165);

  const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 250);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  area.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8a8d86, 2.1));

  const sunlight = new THREE.DirectionalLight(0xfff5e8, 2.2);
  sunlight.position.set(-22, 55, 26);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.set(2048, 2048);
  sunlight.shadow.camera.left = -45;
  sunlight.shadow.camera.right = 45;
  sunlight.shadow.camera.top = 60;
  sunlight.shadow.camera.bottom = -45;
  sunlight.shadow.camera.far = 180;
  sunlight.shadow.bias = -0.0006;
  scene.add(sunlight);

  // ============================================================
  // MATERIALLAR
  // ============================================================
  function mat(color, roughness = 0.85, extra = {}) {
    return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
  }

  const M = {
    wood: mat(0xb98359),
    darkWood: mat(0x8a5b3c),
    lightWood: mat(0xe6c7a2),
    white: mat(0xfffaf5),
    dark: mat(0x34424a),
    fabric: mat(0x8fa9a2),
    fabricPink: mat(0xf2a8c8),
    pink: mat(0xff9dc6),
    hotPink: mat(0xf06ba5),
    softPink: mat(0xffd6e8),
    lavender: mat(0xc7b1f0),
    mint: mat(0xa8e0c5),
    sky: mat(0xa9d8f5),
    yellow: mat(0xffe08a),
    green: mat(0x86cf9c),
    orange: mat(0xffb072),
    gray: mat(0x9aa3a8),
    dirt: mat(0x46372a, 1),
    metal: new THREE.MeshStandardMaterial({ color: 0xb9c6cc, metalness: 0.6, roughness: 0.3 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0xbfe6ff, roughness: 0.12, metalness: 0.1,
      emissive: 0x2b5a78, emissiveIntensity: 0.15
    }),
    screen: new THREE.MeshStandardMaterial({
      color: 0x6fc9e8, emissive: 0x2478a0, emissiveIntensity: 0.5, roughness: 0.2
    }),
    lamp: new THREE.MeshStandardMaterial({
      color: 0xfff3c4, emissive: 0xffd977, emissiveIntensity: 0.9, roughness: 0.4
    }),
    skin: mat(0xffd7b8),
    hair: mat(0x74452f),
    cheek: mat(0xffa8bd),
    eyeWhite: mat(0xffffff),
    eyeDark: mat(0x2b2430)
  };

  // ============================================================
  // FUNKSIYALAR
  // ============================================================
  function makeBox(parent, x, y, z, w, h, d, material0) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material0);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function makeCylinder(parent, x, y, z, radius, height, material0, radiusTop = radius) {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radius, height, 20), material0);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function makeSphere(parent, x, y, z, radius, material0) {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 12), material0);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function addPlant(parent, x, z, scale = 1) {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.scale.setScalar(scale);
    parent.add(p);
    makeCylinder(p, 0, 0.22, 0, 0.22, 0.44, M.orange, 0.28);
    makeCylinder(p, 0, 0.7, 0, 0.04, 0.5, M.green);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leaf = makeSphere(p, Math.cos(a) * 0.22, 0.95 + (i % 2) * 0.14, Math.sin(a) * 0.22, 0.2, M.mint);
      leaf.scale.set(1, 0.5, 1.3);
      leaf.rotation.y = -a;
    }
  }

  // ============================================================
  // TEXNIKA / JIHOZLAR
  // ============================================================
  function makeAppliance(parent, kind, x, z) {
    const a = new THREE.Group();
    a.position.set(x, 0, z);
    parent.add(a);

    switch (kind) {
      case "tv":
        makeBox(a, 0, 1.6, 0, 2.7, 1.55, 0.14, M.dark);
        makeBox(a, 0, 1.6, 0.09, 2.4, 1.3, 0.03, M.screen);
        makeBox(a, 0, 0.7, 0, 3, 0.7, 0.6, M.wood);
        break;
      case "computer":
        makeBox(a, -0.35, 1.3, 0, 1.4, 0.95, 0.1, M.dark);
        makeBox(a, -0.35, 1.3, 0.07, 1.2, 0.75, 0.02, M.screen);
        makeBox(a, -0.35, 0.78, 0, 0.12, 0.5, 0.12, M.dark);
        makeBox(a, -0.35, 0.52, 0.25, 1.25, 0.05, 0.45, M.lightWood);
        makeBox(a, 0.72, 0.62, 0, 0.45, 0.95, 0.75, M.metal);
        makeSphere(a, 0.72, 0.95, 0.39, 0.05, M.mint);
        break;
      case "fridge":
        makeBox(a, 0, 1.45, 0, 1.45, 2.9, 1.25, M.white);
        makeBox(a, 0, 2.0, 0.65, 1.35, 0.05, 0.05, M.metal);
        makeBox(a, 0, 1.15, 0.65, 1.35, 0.05, 0.05, M.metal);
        makeSphere(a, 0.55, 1.75, 0.68, 0.05, M.mint);
        break;
      case "washer":
        makeBox(a, 0, 0.85, 0, 1.55, 1.7, 1.25, M.white);
        makeCylinder(a, 0, 0.85, 0.65, 0.46, 0.06, M.metal);
        makeCylinder(a, 0, 0.85, 0.7, 0.33, 0.06, M.sky);
        makeBox(a, 0, 1.62, 0.66, 1.3, 0.16, 0.06, M.lightWood);
        break;
      case "microwave":
        makeBox(a, 0, 0.5, 0, 1.15, 0.65, 0.75, M.dark);
        makeBox(a, -0.1, 0.52, 0.39, 0.75, 0.42, 0.03, M.screen);
        makeSphere(a, 0.42, 0.52, 0.4, 0.05, M.yellow);
        break;
      case "dishwasher":
        makeBox(a, 0, 0.75, 0, 1.2, 1.5, 1.1, M.white);
        makeBox(a, 0, 0.78, 0.57, 1, 0.1, 0.05, M.metal);
        makeSphere(a, 0.35, 1.3, 0.58, 0.05, M.mint);
        break;
      case "ac":
        makeBox(a, 0, 2.65, 0, 1.6, 0.5, 0.45, M.white);
        makeBox(a, 0, 2.38, 0.2, 1.35, 0.06, 0.05, M.mint);
        makeSphere(a, 0.6, 2.5, 0.24, 0.05, M.yellow);
        break;
      case "speaker":
        makeCylinder(a, 0, 0.65, 0, 0.3, 1.3, M.dark);
        makeSphere(a, 0, 0.95, 0.26, 0.13, M.metal);
        makeSphere(a, 0, 0.45, 0.26, 0.09, M.metal);
        break;
      case "laptop":
        makeBox(a, 0, 0.55, 0, 0.9, 0.05, 0.62, M.metal);
        makeBox(a, 0, 1.0, -0.3, 0.9, 0.6, 0.05, M.dark);
        makeBox(a, 0, 1.0, -0.26, 0.75, 0.47, 0.02, M.screen);
        break;
      case "printer":
        makeBox(a, 0, 0.55, 0, 1.05, 0.75, 0.85, M.white);
        makeBox(a, 0, 0.98, 0.12, 0.95, 0.06, 0.6, M.lightWood);
        makeSphere(a, 0.35, 0.7, 0.44, 0.05, M.mint);
        break;
      case "router":
        makeBox(a, 0, 0.55, 0, 0.55, 0.2, 0.4, M.dark);
        makeCylinder(a, -0.16, 0.78, 0, 0.03, 0.4, M.metal);
        makeCylinder(a, 0.16, 0.78, 0, 0.03, 0.4, M.metal);
        break;
      case "robot":
        makeCylinder(a, 0, 0.16, 0, 0.44, 0.32, M.lavender);
        makeSphere(a, 0, 0.36, 0, 0.16, M.yellow);
        break;
      case "projector":
        makeBox(a, 0, 1.7, 0, 0.95, 0.5, 0.75, M.white);
        makeSphere(a, 0, 1.7, 0.4, 0.13, M.screen);
        makeCylinder(a, 0, 0.85, 0, 0.05, 1.7, M.metal);
        break;
      case "camera":
        makeBox(a, 0, 0.8, 0, 0.75, 0.5, 0.6, M.dark);
        const lens = makeCylinder(a, 0, 0.8, 0.4, 0.19, 0.36, M.metal);
        lens.rotation.x = Math.PI / 2;
        makeSphere(a, 0, 1.12, 0, 0.09, M.yellow);
        break;
      case "tablet":
        makeBox(a, 0, 0.62, 0, 0.72, 0.48, 0.05, M.dark);
        makeBox(a, 0, 0.62, 0.04, 0.6, 0.37, 0.02, M.screen);
        break;
      case "console":
        makeBox(a, 0, 0.5, 0, 0.85, 0.25, 0.6, M.white);
        makeSphere(a, -0.22, 0.5, 0.32, 0.06, M.mint);
        makeBox(a, 0.35, 0.75, 0, 0.2, 0.55, 0.14, M.dark);
        break;
      case "dish":
        makeCylinder(a, 0, 1.0, 0, 0.06, 2, M.metal);
        const plate = makeSphere(a, 0, 2.1, 0, 0.75, M.white);
        plate.scale.set(1, 0.18, 1);
        makeSphere(a, 0, 2.04, 0, 0.12, M.yellow);
        break;
      case "telescope":
        const tube = makeCylinder(a, 0, 1.25, 0, 0.19, 1.35, M.metal);
        tube.rotation.z = 0.5;
        makeCylinder(a, 0, 0.5, 0, 0.07, 1, M.darkWood);
        break;
      case "hub":
        makeSphere(a, 0, 0.55, 0, 0.3, M.softPink);
        makeSphere(a, 0, 0.55, 0.27, 0.09, M.lamp);
        break;
    }
  }

  // ============================================================
  // TASHQI MUHIT: KO'CHA, MAYSA, BOLALAR MAYDONI
  // ============================================================
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), mat(0x7fae72));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.3;
  ground.receiveShadow = true;
  scene.add(ground);

  // Maysalar va gullar
  for (const [x, z, w, d] of [[-26, 0, 14, 18], [26, 0, 14, 18], [0, 25, 30, 12], [0, -25, 30, 12]]) {
    const lawn = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(0x93c981));
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(x, -0.28, z);
    lawn.receiveShadow = true;
    scene.add(lawn);

    for (let i = 0; i < 16; i++) {
      const fx = x + (Math.random() - 0.5) * w * 0.85;
      const fz = z + (Math.random() - 0.5) * d * 0.85;
      makeCylinder(scene, fx, -0.05, fz, 0.02, 0.3, M.green);
      makeSphere(scene, fx, 0.14, fz, 0.1, [M.pink, M.yellow, M.softPink][i % 3]).castShadow = false;
    }
  }

  // Ko'chalar va trotuarlar
  function road(x, z, w, d) {
    makeBox(scene, x, -0.22, z, w, 0.1, d, mat(0x5b6268)).castShadow = false;
    const alongX = w > d;
    const len = alongX ? w : d;
    for (let p = -len / 2 + 1.5; p < len / 2; p += 3) {
      if (alongX) {
        makeBox(scene, x + p, -0.16, z, 1.5, 0.02, 0.12, mat(0xffffff)).castShadow = false;
      } else {
        makeBox(scene, x, -0.16, z + p, 0.12, 0.02, 1.5, mat(0xffffff)).castShadow = false;
      }
    }
    if (alongX) {
      makeBox(scene, x, -0.18, z - d / 2 - 0.7, w, 0.12, 1.4, mat(0xc9c4b8)).castShadow = false;
      makeBox(scene, x, -0.18, z + d / 2 + 0.7, w, 0.12, 1.4, mat(0xc9c4b8)).castShadow = false;
    } else {
      makeBox(scene, x - w / 2 - 0.7, -0.18, z, 1.4, 0.12, d, mat(0xc9c4b8)).castShadow = false;
      makeBox(scene, x + w / 2 + 0.7, -0.18, z, 1.4, 0.12, d, mat(0xc9c4b8)).castShadow = false;
    }
  }

  road(0, 14, 70, 7);
  road(0, -14, 70, 7);
  road(-18, 0, 7, 60);
  road(18, 0, 7, 60);

  // Daraxtlar
  function tree(x, z, s = 1) {
    makeCylinder(scene, x, 0.65 * s, z, 0.2 * s, 1.3 * s, M.darkWood);
    makeSphere(scene, x, 1.9 * s, z, 0.85 * s, M.green);
    makeSphere(scene, x - 0.55 * s, 1.55 * s, z, 0.6 * s, M.mint);
    makeSphere(scene, x + 0.55 * s, 1.6 * s, z, 0.6 * s, M.green);
  }

  [[-28, 9], [-28, -9], [28, 9], [28, -9], [-9, 21], [9, 21], [-9, -21], [9, -21]].forEach(([x, z]) => tree(x, z, 1.2));

  // Ko'cha chiroqlari
  for (const z of [10, -10]) {
    for (const x of [-28, -14, 14, 28]) {
      makeCylinder(scene, x, 1.6, z, 0.07, 3.2, M.metal);
      makeSphere(scene, x, 3.3, z, 0.22, M.lamp).castShadow = false;
    }
  }

  // Mashinalar
  function car(x, z, color) {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    scene.add(c);
    makeBox(c, 0, 0.45, 0, 2.4, 0.7, 1.3, mat(color));
    makeBox(c, 0, 0.95, 0, 1.3, 0.5, 1.1, M.glass);
    for (const dx of [-0.8, 0.8]) {
      for (const dz of [-0.55, 0.55]) {
        makeCylinder(c, dx, 0.22, dz, 0.22, 0.12, M.dark).rotation.x = Math.PI / 2;
      }
    }
  }

  car(-16, 12, 0xef7b7b);
  car(16, -12, 0x86b6ef);

  // Bolalar maydoni
  function playground(x, z) {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    scene.add(p);

    // Maydoncha va panjara
    makeBox(p, 0, -0.05, 0, 12, 0.1, 10, mat(0xf3d8bd)).castShadow = false;
    for (const sx of [-6, 6]) {
      for (let i = 0; i <= 10; i++) makeCylinder(p, sx, 0.7, -5 + i, 0.06, 1.4, M.lightWood);
    }
    for (const sz of [-5, 5]) {
      for (let i = 0; i <= 12; i++) makeCylinder(p, -6 + i, 0.7, sz, 0.06, 1.4, M.lightWood);
    }

    // Belanchak
    makeBox(p, -3, 1.6, -1, 0.15, 3.2, 0.15, M.metal);
    makeBox(p, -1, 1.6, -1, 0.15, 3.2, 0.15, M.metal);
    makeBox(p, -2, 3.2, -1, 2.4, 0.15, 0.15, M.metal);
    makeBox(p, -2.6, 1.4, -1, 0.9, 0.1, 0.5, M.pink);
    makeBox(p, -1.4, 1.4, -1, 0.9, 0.1, 0.5, M.yellow);

    // Slayd
    makeBox(p, 2.4, 1.2, -2, 1.2, 2.4, 1.2, M.wood);
    makeBox(p, 2.4, 0.9, 0.5, 1, 0.12, 3.2, M.sky).rotation.x = -0.5;
    makeCylinder(p, 2.4, 2.7, -2, 1, 0.1, M.sky);

    // Qum qutisi va karusel
    makeBox(p, 0, 0.05, 2.8, 3.2, 0.1, 2.4, M.wood);
    makeBox(p, 0, 0.12, 2.8, 2.9, 0.06, 2.1, mat(0xe8cf9a));
    makeCylinder(p, 4, 0.6, 2.4, 0.12, 1.2, M.metal);
    makeCylinder(p, 4, 1.2, 2.4, 1.4, 0.12, M.hotPink);
  }

  playground(-30, 0);

  // ============================================================
  // 10 QAVATLI UY
  // ============================================================
  const FLOORS = 10;
  const FLOOR_H = 4.4;
  const roomXs = [-7.6, 0, 7.6];
  const roomZ = -3;

  const floorNames = [
    ["ZAL", "MEHMAN XONA", "OSHXONA"],
    ["YOTOQXONA", "KIYINISH XONASI", "HAMMOM"],
    ["BOLALAR XONASI", "O'YIN XONASI", "KUTUBXONA"],
    ["OFIS", "KOMPYUTER XONASI", "PRINTER XONASI"],
    ["TA'LIM XONASI", "LABORATORIYA", "EKRAN XONASI"],
    ["KIR YUVISH XONASI", "HAMMOM", "SAUNA"],
    ["SPORT ZALI", "GIMNASTIKA ZALI", "MEDIA XONA"],
    ["IJOD XONASI", "STUDIYA", "FOTOXONA"],
    ["SERVER XONASI", "BOSHQARUV MARKAZI", "XAVFSIZLIK XONASI"],
    ["PENTXAUSS", "TERRASSA", "AQUAPARK"]
  ];

  // Har xonadagi texnikalar
  const floorTech = [
    [["tv", "speaker"], ["tv", "hub"], ["robot", "hub"]],
    [["fridge", "microwave"], ["washer", "dishwasher"], ["tv", "ac"]],
    [["tv", "console"], ["tablet", "console"], ["ac", "speaker"]],
    [["computer", "printer"], ["computer", "router"], ["laptop", "printer"]],
    [["projector", "laptop"], ["computer", "router"], ["tablet", "hub"]],
    [["washer", "ac"], ["dishwasher", "hub"], ["speaker", "ac"]],
    [["tv", "speaker"], ["console", "tv"], ["hub", "ac"]],
    [["camera", "computer"], ["camera", "hub"], ["computer", "speaker"]],
    [["computer", "router"], ["hub", "speaker"], ["hub", "camera"]],
    [["dish", "hub"], ["telescope", "speaker"], ["tv", "hub"]]
  ];

  const roomTaskTypes = [
    ["trash", "vacuum", "sweep"],
    ["dust", "mop", "tech"],
    ["tech", "trash", "mop"]
  ];

  const wallColors = [0xffe6f1, 0xf0e6ff, 0xe3f5e9, 0xfff0dd, 0xe7f0fb, 0xfff1d6, 0xf2e7dc, 0xf5e9fb, 0xe4f2e6, 0xe9f6dc];
  const floorColors = [0xd9b894, 0xe0c2a2, 0xded7bd, 0xd7b895, 0xcadfe2, 0xe2c7a6, 0xcbb094, 0xd7c0a8, 0xc9d8c6, 0xc6d6b6];

  const floorGroups = [];
  const domes = [];
  const tasks = [];

  const domeMat = new THREE.MeshStandardMaterial({
    color: 0xffd4ea, transparent: true, opacity: 0.18,
    roughness: 0.15, metalness: 0.05, side: THREE.DoubleSide, depthWrite: false
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.4, depthWrite: false
  });

  // ============================================================
  // VAZIFALAR
  // ============================================================
  const taskLabels = {
    trash: "Axlat tozalash",
    vacuum: "Plesos qilish",
    sweep: "Supurish",
    dust: "Chang artish",
    mop: "Polni yuvish",
    tech: "Texnikani artish"
  };

  const markerMat = new THREE.MeshBasicMaterial({ color: 0x4affb8 });
  const hintMat = new THREE.MeshStandardMaterial({
    color: 0xffe066, emissive: 0xffb300, emissiveIntensity: 0.6
  });

  function addTask(floorIndex, x, z, type) {
    const group = new THREE.Group();
    group.position.set(x, floorIndex * FLOOR_H, z);
    scene.add(group);

    if (type === "trash") {
      makeSphere(group, -0.2, 0.12, 0.1, 0.16, M.gray);
      makeSphere(group, 0.18, 0.1, -0.05, 0.13, M.gray);
      makeBox(group, 0.05, 0.09, 0.2, 0.25, 0.16, 0.2, M.softPink);
    } else if (type === "vacuum") {
      makeBox(group, 0, 0.24, 0, 0.75, 0.36, 0.55, M.lavender);
      makeSphere(group, -0.22, 0.13, 0.3, 0.13, M.dark);
      makeSphere(group, 0.22, 0.13, 0.3, 0.13, M.dark);
      makeCylinder(group, 0.1, 0.72, -0.12, 0.055, 0.9, M.metal).rotation.x = -0.35;
      makeBox(group, -0.55, 0.11, 0.35, 0.4, 0.12, 0.32, M.dark);
    } else if (type === "sweep") {
      const pile = makeSphere(group, 0, 0.09, 0, 0.34, M.dirt);
      pile.scale.set(1.4, 0.35, 1);
      makeCylinder(group, 0.45, 0.6, 0.1, 0.04, 1.3, M.darkWood).rotation.z = 0.55;
      makeCylinder(group, 0.83, 0.15, 0.1, 0.22, 0.32, M.yellow, 0.05).rotation.z = 0.55;
    } else if (type === "dust") {
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        makeSphere(group, Math.cos(a) * 0.25, 0.1 + (k % 2) * 0.1, Math.sin(a) * 0.25, 0.13, M.gray);
      }
    } else if (type === "mop") {
      makeCylinder(group, 0, 0.08, 0, 0.36, 0.08, M.sky);
      makeCylinder(group, 0.22, 0.62, 0, 0.04, 1.15, M.darkWood).rotation.z = 0.18;
      makeBox(group, 0.45, 0.06, 0, 0.3, 0.1, 0.38, M.white);
      makeCylinder(group, -0.5, 0.25, 0.15, 0.22, 0.5, M.mint, 0.28);
    } else {
      // texnika
      makeBox(group, 0, 0.32, 0, 0.72, 0.55, 0.45, M.dark);
      makeBox(group, 0, 0.36, 0.24, 0.56, 0.36, 0.02, M.screen);
      makeSphere(group, 0, 0.68, 0, 0.08, M.lamp);
    }

    group.traverse(child => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.04, 8, 24), markerMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;
    group.add(ring);

    const hint = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), hintMat);
    hint.position.y = 1.15;
    group.add(hint);

    tasks.push({
      group,
      floor: floorIndex,
      label: taskLabels[type],
      done: false,
      ring,
      hint,
      phase: Math.random() * Math.PI * 2
    });
  }

  // ============================================================
  // QAVATLARNI QURISH
  // ============================================================
  function addDome(parent, x, z, floorIndex) {
    const d = new THREE.Group();
    d.position.set(x, 3.9, z);
    parent.add(d);

    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(3.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
      domeMat
    );
    cap.scale.y = 0.3;
    d.add(cap);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.08, 8, 32), ribMat);
    ring.rotation.x = Math.PI / 2;
    d.add(ring);

    for (let k = 0; k < 4; k++) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(3.5, 0.05, 8, 32, Math.PI),
        ribMat
      );
      rib.scale.y = 0.3;
      rib.rotation.y = (k * Math.PI) / 4;
      d.add(rib);
    }

    makeSphere(d, 0, 1.12, 0, 0.18, M.yellow).castShadow = false;
    domes.push({ group: d, floor: floorIndex });
  }

  function buildFloor(f) {
    const g = new THREE.Group();
    g.position.y = f * FLOOR_H;
    scene.add(g);
    floorGroups.push(g);

    const wall = mat(wallColors[f]);

    // Asosiy pol va yo'lak
    makeBox(g, 0, -0.1, -1, 24, 0.2, 18, mat(floorColors[f]));
    makeBox(g, 0, 0.02, 4.2, 23, 0.04, 4, mat(0xcbb9a6));
    makeBox(g, 0, 0.04, 2.3, 23, 0.04, 0.15, M.softPink);
    makeBox(g, 0, 0.04, 6.1, 23, 0.04, 0.15, M.softPink);

    // Tashqi devorlar
    makeBox(g, 0, 2, -8.5, 24, 4, 0.25, wall);
    makeBox(g, -12, 2, -1, 0.25, 4, 18, wall);
    makeBox(g, 12, 2, -1, 0.25, 4, 18, wall);
    makeBox(g, 0, 2, 6.5, 24, 4, 0.25, wall);

    // Lift shaxtasi
    makeBox(g, 10.4, 2, 4.2, 2.3, 4, 2.3, mat(0xd9e8f0, 0.4, {
      transparent: true, opacity: 0.45, depthWrite: false
    })).castShadow = false;
    makeBox(g, 10.4, 1.6, 3.0, 2.4, 3.2, 0.12, M.lightWood);

    // Yo'lak chiroqlari
    for (const x of [-8, -4, 0, 4, 8]) {
      makeSphere(g, x, 3.5, 4.2, 0.16, M.lamp).castShadow = false;
    }

    for (let r = 0; r < 3; r++) {
      const rx = roomXs[r];

      // Xona polii
      makeBox(g, rx, 0.03, roomZ, 7.3, 0.06, 10, mat(floorColors[(f + r) % 10]));

      // Devorlar
      makeBox(g, rx, 2, -8.15, 7.3, 4, 0.2, wall);
      makeBox(g, rx - 3.65, 2, roomZ, 0.2, 4, 10, wall);
      makeBox(g, rx + 3.65, 2, roomZ, 0.2, 4, 10, wall);
      makeBox(g, rx - 2.25, 2, 1.95, 2.8, 4, 0.2, wall);
      makeBox(g, rx + 2.25, 2, 1.95, 2.8, 4, 0.2, wall);
      makeBox(g, rx, 3.6, 1.95, 1.7, 0.8, 0.2, wall);
      makeBox(g, rx - 0.85, 1.6, 2.03, 0.12, 3.2, 0.24, M.wood);
      makeBox(g, rx + 0.85, 1.6, 2.03, 0.12, 3.2, 0.24, M.wood);
      makeBox(g, rx, 3.25, 2.03, 1.8, 0.12, 0.24, M.wood);

      // Deraza
      makeBox(g, rx - 1.5, 2.5, -8.02, 2, 1.4, 0.08, M.glass);
      makeBox(g, rx - 1.5, 2.5, -7.96, 0.07, 1.4, 0.1, M.white);
      makeBox(g, rx - 1.5, 2.5, -7.95, 2.1, 0.07, 0.1, M.white);
      makeBox(g, rx - 2.6, 2.5, -7.9, 0.28, 1.6, 0.12, M.pink);
      makeBox(g, rx - 0.4, 2.5, -7.9, 0.28, 1.6, 0.12, M.pink);

      // Chiroq
      makeCylinder(g, rx, 3.6, roomZ, 0.03, 0.6, M.darkWood);
      makeSphere(g, rx, 3.25, roomZ, 0.18, M.lamp).castShadow = false;
      if (r === 1) {
        const point = new THREE.PointLight(0xffe6bb, 0.5, 10);
        point.position.set(rx, 3.0, roomZ);
        g.add(point);
      }

      // Oddiy mebel
      makeBox(g, rx, 0.45, -5, 3.1, 0.14, 1.5, M.wood);
      for (const dx of [-1.3, 1.3]) for (const dz of [-0.55, 0.55]) {
        makeBox(g, rx + dx, 0.22, -5 + dz, 0.1, 0.45, 0.1, M.darkWood);
      }
      makeBox(g, rx - 2.4, 0.4, -5, 0.8, 0.8, 0.8, M.fabricPink);
      makeBox(g, rx + 2.4, 0.4, -5, 0.8, 0.8, 0.8, M.fabric);
      const rug = makeBox(g, rx, 0.065, -1.4, 4.4, 0.03, 2.8, mat([0xffd0e5, 0xe0d2ff, 0xd6f2e4][r]));
      rug.castShadow = false;
      addPlant(g, rx + 2.9, -7, 0.7);

      // Texnikalar
      floorTech[f][r].forEach((kind, idx) => {
        makeAppliance(g, kind, rx - 1.7 + idx * 1.7, -6.6);
      });

      // Gumbaz
      addDome(g, rx, roomZ, f);

      // Vazifalar
      const spots = [[-2.2, 1.9], [0, -0.3], [2.2, 1.9]];
      roomTaskTypes[r].forEach((type, k) => {
        addTask(f, rx + spots[k][0], roomZ + spots[k][1], type);
      });
    }
  }

  for (let f = 0; f < FLOORS; f++) buildFloor(f);

  // Lift kabinasi
  const liftCar = new THREE.Group();
  scene.add(liftCar);
  makeBox(liftCar, 10.4, 1, 4.2, 1.9, 2, 1.9, M.lightWood);
  makeBox(liftCar, 10.4, 1, 5.18, 1.7, 1.7, 0.05, M.glass);
  makeSphere(liftCar, 10.4, 1.8, 4.2, 0.12, M.lamp).castShadow = false;

  // ============================================================
  // CHIBI QAHRAMON
  // ============================================================
  const player = new THREE.Group();
  scene.add(player);

  const body = new THREE.Group();
  player.add(body);

  const dress = makeCylinder(body, 0, 0.78, 0, 0.4, 0.72, M.pink, 0.2);
  dress.material = M.pink;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.045, 8, 20), M.white);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.13;
  collar.castShadow = true;
  body.add(collar);
  makeSphere(body, 0, 1.1, 0.19, 0.06, M.yellow);

  const head = new THREE.Group();
  head.position.set(0, 1.55, 0.08);
  body.add(head);

  makeSphere(head, 0, 0.05, -0.13, 0.44, M.hair);
  makeSphere(head, 0, 0, 0, 0.4, M.skin);
  makeSphere(head, -0.19, 0.27, 0.26, 0.16, M.hair);
  makeSphere(head, 0, 0.31, 0.3, 0.17, M.hair);
  makeSphere(head, 0.19, 0.27, 0.26, 0.16, M.hair);
  makeSphere(head, -0.37, -0.07, -0.02, 0.15, M.hair);
  makeSphere(head, 0.37, -0.07, -0.02, 0.15, M.hair);
  makeSphere(head, 0.44, -0.02, -0.25, 0.18, M.hair);
  makeSphere(head, 0.54, -0.28, -0.32, 0.13, M.hair);
  makeSphere(head, 0.47, 0.23, -0.16, 0.1, M.hotPink);
  makeSphere(head, 0.62, 0.23, -0.16, 0.1, M.hotPink);
  makeSphere(head, 0.545, 0.23, -0.1, 0.055, M.yellow);

  for (const side of [-1, 1]) {
    makeSphere(head, side * 0.15, 0.03, 0.39, 0.09, M.eyeWhite);
    makeSphere(head, side * 0.15, 0.02, 0.46, 0.05, M.eyeDark);
    makeSphere(head, side * 0.135, 0.055, 0.5, 0.018, M.eyeWhite);
    makeSphere(head, side * 0.255, -0.1, 0.33, 0.065, M.cheek);
  }

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 8, 20, Math.PI), M.eyeDark);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.15, 0.4);
  head.add(smile);

  const leftArm = new THREE.Group();
  const rightArm = new THREE.Group();
  leftArm.position.set(-0.3, 1.05, 0);
  rightArm.position.set(0.3, 1.05, 0);
  body.add(leftArm, rightArm);
  makeCylinder(leftArm, 0, -0.21, 0, 0.075, 0.42, M.pink);
  makeSphere(leftArm, 0, -0.45, 0, 0.09, M.skin);
  makeCylinder(rightArm, 0, -0.21, 0, 0.075, 0.42, M.pink);
  makeSphere(rightArm, 0, -0.45, 0, 0.09, M.skin);
  makeCylinder(rightArm, 0.02, -0.68, 0.06, 0.035, 0.7, M.darkWood);
  makeCylinder(rightArm, 0.02, -1.03, 0.06, 0.17, 0.28, M.yellow, 0.05);

  const leftLeg = new THREE.Group();
  const rightLeg = new THREE.Group();
  leftLeg.position.set(-0.14, 0.42, 0);
  rightLeg.position.set(0.14, 0.42, 0);
  body.add(leftLeg, rightLeg);
  makeCylinder(leftLeg, 0, -0.16, 0, 0.075, 0.34, M.white);
  makeSphere(leftLeg, 0, -0.36, 0.04, 0.11, M.hotPink);
  makeCylinder(rightLeg, 0, -0.16, 0, 0.075, 0.34, M.white);
  makeSphere(rightLeg, 0, -0.36, 0.04, 0.11, M.hotPink);

  const shadowBlob = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 24),
    new THREE.MeshBasicMaterial({ color: 0x3a2a33, transparent: true, opacity: 0.2, depthWrite: false })
  );
  shadowBlob.rotation.x = -Math.PI / 2;
  shadowBlob.position.y = 0.03;
  scene.add(shadowBlob);

  // ============================================================
  // QAVAT BOSHQARUV
  // ============================================================
  let currentFloor = 0;
  let roofVisible = true;

  const floorEl = document.getElementById("floor");
  const floorNameEl = document.getElementById("floorName");

  function updateVisibility() {
    floorGroups.forEach((g, i) => { g.visible = i <= currentFloor; });
    domes.forEach(d => { d.group.visible = roofVisible && d.floor <= currentFloor; });
    tasks.forEach(t => { t.group.visible = floorGroups[t.floor].visible; });
    floorEl.textContent = (currentFloor + 1) + "/" + FLOORS;
    floorNameEl.textContent = floorNames[currentFloor][0];
    liftCar.position.y = currentFloor * FLOOR_H;
  }

  function goFloor(delta) {
    const next = THREE.MathUtils.clamp(currentFloor + delta, 0, FLOORS - 1);
    if (next === currentFloor) return;
    currentFloor = next;
    player.position.y = currentFloor * FLOOR_H;
    updateVisibility();
    const names = floorNames[currentFloor].join(", ");
    document.getElementById("missionText").textContent =
      (currentFloor + 1) + "-qavat: " + names + " — vazifalar kutmoqda!";
  }

  const upBtn = document.getElementById("upBtn");
  const downBtn = document.getElementById("downBtn");
  const roofBtn = document.getElementById("roofBtn");

  upBtn.addEventListener("click", () => goFloor(1));
  downBtn.addEventListener("click", () => goFloor(-1));
  roofBtn.addEventListener("click", () => {
    roofVisible = !roofVisible;
    roofBtn.textContent = roofVisible ? "🏠 Gumbaz: yopiq" : "☁️ Gumbaz: ochiq";
    roofBtn.classList.toggle("is-open", !roofVisible);
    updateVisibility();
  });

  updateVisibility();
  document.getElementById("progress").textContent = "0/" + tasks.length;

  // ============================================================
  // UCHQUN, BALL VA TOZALASH
  // ============================================================
  const sparkleGeo = new THREE.OctahedronGeometry(0.12);
  const sparkleMats = [
    new THREE.MeshBasicMaterial({ color: 0xffe066 }),
    new THREE.MeshBasicMaterial({ color: 0xff9dc6 }),
    new THREE.MeshBasicMaterial({ color: 0x8affd1 })
  ];
  const sparkles = [];

  function spawnSparkles(pos) {
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(sparkleGeo, sparkleMats[i % 3]);
      m.position.copy(pos);
      m.position.y += 0.5;
      scene.add(m);
      sparkles.push({
        mesh: m,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 3,
          Math.random() * 2.5 + 0.8,
          (Math.random() - 0.5) * 3
        ),
        life: 0.9,
        maxLife: 0.9
      });
    }
  }

  function floatScore(worldPos, text) {
    const v = worldPos.clone().project(camera);
    const el = document.createElement("div");
    el.className = "float-score";
    el.textContent = text;
    el.style.left = (v.x * 0.5 + 0.5) * innerWidth + "px";
    el.style.top = (-v.y * 0.5 + 0.5) * innerHeight + "px";
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 950);
  }

  let score = 0;
  let completed = 0;
  let nearby = null;

  function cleanNearby() {
    if (!nearby) return;
    nearby.done = true;
    nearby.group.visible = false;
    spawnSparkles(nearby.group.position);
    floatScore(nearby.group.position, "+50 ⭐");

    score += 50;
    completed++;
    document.getElementById("score").textContent = score;
    document.getElementById("progress").textContent = completed + "/" + tasks.length;
    document.getElementById("missionText").textContent = nearby.label + " — bajarildi! ✨";
    nearby = null;

    if (completed === tasks.length) {
      document.getElementById("missionText").textContent = "Tabriklaymiz! 10 qavat butunlay tozalandi! 🏆";
      document.getElementById("finalScore").textContent = score;
      document.getElementById("modal").classList.remove("hidden");
    }
  }

  document.getElementById("cleanBtn").addEventListener("click", cleanNearby);
  document.getElementById("againBtn").addEventListener("click", () => location.reload());
  document.getElementById("modal").addEventListener("click", e => {
    if (e.target.id === "modal") location.reload();
  });

  // ============================================================
  // BOSHQARUV
  // ============================================================
  const keys = {};
  let walkTime = 0;

  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (k === "e") cleanNearby();
    if (k === " ") goFloor(1);
    if (k === "q") goFloor(-1);
    if (k === "r") roofBtn.click();

    if (["w", "a", "s", "d", " ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
      e.preventDefault();
    }
  });

  addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
  });

  document.querySelectorAll("[data-key]").forEach(button => {
    const key = button.dataset.key;
    button.addEventListener("pointerdown", e => {
      e.preventDefault();
      keys[key] = true;
      button.classList.add("pressed");
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
      button.addEventListener(event, () => {
        keys[key] = false;
        button.classList.remove("pressed");
      });
    });
  });

  function findNearbyTask() {
    nearby = null;
    let closest = 2.4;
    for (const task of tasks) {
      if (task.done || !task.group.visible) continue;
      const distance = player.position.distanceTo(task.group.position);
      if (distance < closest) {
        closest = distance;
        nearby = task;
      }
    }
    document.getElementById("helpText").textContent = nearby
      ? nearby.label + " — E yoki TOZALASH"
      : "WASD — yurish · E — tozalash · Bo'shliq — yuqori · Q — pastki";
  }

  function updateRoom() {
    let best = 0;
    let bestDist = Infinity;
    for (let r = 0; r < 3; r++) {
      const d = Math.abs(player.position.x - roomXs[r]);
      if (d < bestDist) {
        bestDist = d;
        best = r;
      }
    }
    floorNameEl.textContent = floorNames[currentFloor][best];
  }

  // ============================================================
  // KAMERA VA SIKL
  // ============================================================
  const cameraOffset = new THREE.Vector3(0, 9.5, 12.5);
  const clock = new THREE.Clock();
  let elapsed = 0;

  function updateCamera() {
    const target = player.position.clone().add(cameraOffset);
    camera.position.lerp(target, 0.08);
    camera.lookAt(player.position.x, player.position.y + 1, player.position.z - 1.5);
  }

  function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.04);
    elapsed += delta;

    const direction = new THREE.Vector3();
    if (keys.w || keys.arrowup) direction.z -= 1;
    if (keys.s || keys.arrowdown) direction.z += 1;
    if (keys.a || keys.arrowleft) direction.x -= 1;
    if (keys.d || keys.arrowright) direction.x += 1;

    if (direction.lengthSq() > 0) {
      direction.normalize();
      player.position.addScaledVector(direction, 5 * delta);
      player.rotation.y = Math.atan2(direction.x, direction.z);
      walkTime += delta * 11;
      leftLeg.rotation.x = Math.sin(walkTime) * 0.55;
      rightLeg.rotation.x = -Math.sin(walkTime) * 0.55;
      leftArm.rotation.x = -Math.sin(walkTime) * 0.45;
      rightArm.rotation.x = Math.sin(walkTime) * 0.35;
    } else {
      leftLeg.rotation.x *= 0.82;
      rightLeg.rotation.x *= 0.82;
      leftArm.rotation.x *= 0.82;
      rightArm.rotation.x *= 0.82;
    }

    body.position.y = Math.sin(elapsed * (walkTime > 0 && direction.lengthSq() > 0 ? 11 : 2.2)) * 0.035;
    head.rotation.z = Math.sin(elapsed * 1.6) * 0.035;

    player.position.x = THREE.MathUtils.clamp(player.position.x, -11.5, 11.5);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -8, 5.8);
    shadowBlob.position.x = player.position.x;
    shadowBlob.position.z = player.position.z;
    shadowBlob.position.y = player.position.y + 0.03;

    for (const task of tasks) {
      if (task.done || !task.group.visible) continue;
      const pulse = 1 + Math.sin(elapsed * 3 + task.phase) * 0.12;
      task.ring.scale.setScalar(pulse);
      task.hint.position.y = 1.15 + Math.sin(elapsed * 2.5 + task.phase) * 0.16;
      task.hint.rotation.y += delta * 1.5;
    }

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.life -= delta;
      s.velocity.y -= 4 * delta;
      s.mesh.position.addScaledVector(s.velocity, delta);
      s.mesh.rotation.x += delta * 6;
      s.mesh.rotation.y += delta * 5;
      s.mesh.scale.setScalar(Math.max(0, s.life / s.maxLife));
      if (s.life <= 0) {
        scene.remove(s.mesh);
        sparkles.splice(i, 1);
      }
    }

    findNearbyTask();
    updateRoom();
    updateCamera();
    renderer.render(scene, camera);
  }

  player.position.set(0, 0, 4.2);
  camera.position.set(0, 9.5, 17);
  camera.lookAt(0, 1, 0);

  loading.style.display = "none";
  animate();

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

} catch (error) {
  console.error(error);
  showError(
    "O'yin ishga tushmadi. Internetni tekshiring va Live Server orqali qayta oching. Xato: " +
    error.message
  );
}
