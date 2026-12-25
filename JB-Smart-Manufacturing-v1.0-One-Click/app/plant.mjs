import * as T from "./three.js";
import { names, colors, gates } from "./engine.mjs";
const V = T.Vector3;
export function plant(inspect) {
  const r = new T.WebGLRenderer({ alpha: true, antialias: true }),
    s = new T.Scene(),
    c = new T.PerspectiveCamera(36, 1, 0.08, 110);
  scene.append(r.domElement);
  const dark = 0x19283a,
    blue = 0x29527a,
    steel = 0x7f9ab2,
    light = 0xd3e1e9,
    orange = 0xff6514,
    gold = 0xffbb23,
    black = 0x0c1826,
    teal = "#34ffda",
    white = "#ceefff",
    red = "#ff493c";
  const cube = new T.BoxGeometry(),
    tube = new T.CylinderGeometry(1, 1, 1, 16),
    orb = new T.SphereGeometry(1, 14, 10);
  const fixed = new T.Group();
  s.add(fixed);
  const materials = new Map();
  function mat(v) {
    if (v.isMaterial) return v;
    if (!materials.has(v))
      materials.set(
        v,
        typeof v === "string"
          ? new T.MeshBasicMaterial({ color: v })
          : new T.MeshStandardMaterial({
              color: v,
              metalness: 0.21,
              roughness: 0.52,
            }),
      );
    return materials.get(v);
  }
  function at(p, m, x, y, z) {
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function group(p, x = 0, y = 0, z = 0) {
    return at(p, new T.Group(), x, y, z);
  }
  function obj(p, g, x, y, z, w, h, d, k) {
    let m = at(p, new T.Mesh(g, mat(k)), x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  const box = (p, ...a) => obj(p, cube, ...a),
    ball = (p, ...a) => obj(p, orb, ...a),
    cyl = (p, x, y, z, a, b, k) => obj(p, tube, x, y, z, a, b, a, k);
  function beam(p, a, b, w, k, d = w) {
    let v = new V(...b).sub(new V(...a)),
      mid = new V(...a).addScaledVector(v, 0.5);
    let m = box(p, ...mid.toArray(), w, v.length(), d, k);
    m.quaternion.setFromUnitVectors(new V(0, 1, 0), v.normalize());
    return m;
  }
  const sky = new T.HemisphereLight(0xe1f4ff, 0x8895b2, 1.94);
  s.add(sky);
  let sun = at(s, new T.DirectionalLight(0xfff1d8, 2.25), 6, 13, 7);
  let rim = at(s, new T.DirectionalLight(0x87dbff, 1.4), -6, 5, -7);
  const glass = new T.MeshStandardMaterial({
    color: 0x4fcaff,
    transparent: true,
    opacity: 0.21,
    depthWrite: false,
  });
  function canvas(w, h) {
    let a = document.createElement("canvas");
    a.width = w;
    a.height = h;
    let t = new T.CanvasTexture(a);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    return [a.getContext("2d"), t];
  }
  const [sh, tex] = canvas(128, 128),
    rad = sh.createRadialGradient(64, 64, 0, 64, 64, 64);
  rad.addColorStop(0, "#030b18eb");
  rad.addColorStop(0.56, "#06132288");
  rad.addColorStop(1, "#00132900");
  sh.fillStyle = rad;
  sh.fillRect(0, 0, 128, 128);
  const shade = new T.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  function shadow(p, x, z, w, d) {
    obj(p, new T.PlaneGeometry(), x, 0.038, z, w, 1, d, shade).scale.set(
      w,
      d,
      1,
    );
    p.children.at(-1).rotation.x = -Math.PI / 2;
  }
  function sign(p, x, y, z, w, h, text, col = white, bg = "#102138") {
    const [g, t] = canvas(768, Math.max(72, Math.round((768 * h) / w))),
      H = t.image.height;
    const m = obj(
      p,
      new T.PlaneGeometry(),
      x,
      y,
      z,
      w,
      h,
      1,
      new T.MeshBasicMaterial({ map: t }),
    );
    g.fillStyle = bg;
    g.fillRect(0, 0, 768, H);
    g.fillStyle = col;
    g.font = "bold " + Math.min(108, H * 0.66) + "px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 384, H * 0.53, 706);
    t.needsUpdate = true;
    return m;
  }
  function screen(p, x, y, z, w, h) {
    box(p, x, y, z, w + 0.09, h + 0.09, 0.09, black);
    let [g, t] = canvas(720, 360);
    obj(
      p,
      new T.PlaneGeometry(),
      x,
      y,
      z + 0.051,
      w,
      h,
      1,
      new T.MeshBasicMaterial({ map: t }),
    );
    return function (title, value, sub, series = [], fault = false) {
      let color = fault ? "#ff735b" : teal;
      g.fillStyle = "#0b1e34";
      g.fillRect(0, 0, 720, 360);
      g.fillStyle = color;
      g.font = "bold 36px sans-serif";
      g.fillText(title, 30, 60, 660);
      g.fillStyle = "#f1f8ff";
      g.font = "bold 66px sans-serif";
      g.fillText(value, 30, 150, 660);
      g.fillStyle = "#aecce3";
      g.font = "30px sans-serif";
      g.fillText(sub, 30, 202, 660);
      g.fillStyle = "#224562";
      for (let i = 0; i < 4; i++) g.fillRect(30, 246 + 28 * i, 660, 2);
      g.strokeStyle = color;
      g.lineWidth = 6;
      g.beginPath();
      series
        .slice(-32)
        .forEach((v, j, a) =>
          g.lineTo(30 + (660 * j) / Math.max(1, a.length - 1), 330 - 14 * v),
        );
      g.stroke();
      t.needsUpdate = true;
    };
  }
  const F = fixed;
  box(F, 0, -0.34, 0, 20.3, 0.6, 14.3, dark);
  box(F, 0, -0.13, 0, 20.32, 0.047, 14.32, "#319bc0");
  for (let x = -9.5; x < 10; x++)
    for (let z = -6.5; z < 7; z++)
      box(
        F,
        x,
        0,
        z,
        0.996,
        0.05,
        0.996,
        (x + z) % 3 === 0 ? 0x647c91 : 0x698295,
      );
  for (let z of [-3.12, 3.22, 6.5]) box(F, 0, 0.033, z, 19.5, 0.01, 0.06, gold);
  for (let x of [-9.66, 9.66]) box(F, x, 0.032, 0, 0.065, 0.01, 13, gold);
  for (let j = 0; j < 2; j++) {
    let wall = group(F, j ? -10 : 0, 0, j ? 0 : -7);
    wall.rotation.y = j ? Math.PI / 2 : 0;
    let w = j ? 14 : 20;
    box(wall, 0, 2.6, 0, w, 5.2, 0.18, 0x31495e);
    for (let k = -w / 2; k < w / 2; k += 2) {
      box(wall, k + 1, 3.64, 0.11, 1.92, 2.27, 0.04, "#99cce0");
      for (let h = 0; h < 3; h++)
        box(wall, k + 1, 2.48 + 0.78 * h, 0.15, 1.99, 0.049, 0.08, steel);
      box(wall, k + 1, 3.62, 0.17, 0.037, 2.28, 0.08, steel);
      box(wall, k, 2.62, 0.22, 0.18, 5.28, 0.3, dark);
      box(wall, k, 0.46, 0.24, 0.22, 0.92, 0.36, gold);
      beam(wall, [k, 4.83, 0.3], [k + 2, 5.32, 0.3], 0.065, steel);
    }
    for (let h of [2.26, 4.84, 5.3]) box(wall, 0, h, 0.24, w, 0.13, 0.26, dark);
    for (let v of [1.85, 2.04])
      box(wall, 0, v, 0.33, w, 0.083, 0.1, v > 2 ? orange : steel);
    for (let x = -w / 2 + 1; x < w / 2; x += 4)
      box(wall, x, 4.65, 0.37, 1.87, 0.085, 0.1, "#eefeff");
  }
  for (let x of [-8.9, -4.3, 3.1, 8.7]) {
    box(F, x, 2.48, -6.4, 0.26, 5, 0.33, blue);
    beam(F, [x, 4, -6.4], [x, 5.18, -5.25], 0.18, blue);
  }
  box(F, 0, 5.24, -5.45, 19.8, 0.45, 0.38, gold);
  for (let x = -9; x <= 9; x += 1.5)
    box(F, x, 5.25, -5.25, 0.09, 0.39, 0.02, 0xd57b13);
  box(F, 4, 5.02, -5.45, 1.38, 0.47, 0.75, dark);
  for (let x of [3.87, 4.13]) cyl(F, x, 4.39, -5.23, 0.026, 1.2, black);
  box(F, 4, 3.85, -5.23, 0.39, 0.32, 0.27, gold);
  sign(
    F,
    -5,
    5.24,
    -5.246,
    3.6,
    0.39,
    "ASSEMBLY   /   01",
    "#172432",
    "#f9b52b",
  );
  let room = group(F, -6.2, 0, -5.19);
  box(room, 0, 0.21, 0, 6.5, 0.41, 3.25, blue);
  box(room, 0, 0.43, 0, 6.46, 0.07, 3.28, light);
  box(room, 0, 3.39, 0, 6.47, 0.22, 3.2, dark);
  box(room, 0, 3.27, 1.58, 6.3, 0.064, 0.05, teal);
  sign(room, 0, 3.64, 1.61, 4.8, 0.51, "OPERATIONS    /    A", teal);
  for (let x of [-3.12, -1.09, 1.09, 3.12])
    box(room, x, 1.9, 1.55, 0.075, 2.94, 0.08, dark);
  for (let x of [-2.09, 2.09])
    box(room, x, 1.89, 1.56, 2.01, 2.77, 0.02, glass);
  for (let x of [-3.12, 3.12]) box(room, x, 1.88, 0, 0.04, 2.82, 3.08, glass);
  box(room, 0, 1.2, 0.61, 5.6, 0.13, 0.68, steel);
  for (let x of [-2.4, 2.4]) box(room, x, 0.83, 0.61, 0.29, 0.81, 0.61, dark);
  let consoles = [-1.8, 0, 1.8].map((x) =>
    screen(room, x, 1.69, 0.62, 1.33, 0.74),
  );
  const board = screen(F, 0.48, 3.46, -6.41, 5.44, 2.48);
  sign(F, 0.48, 1.81, -6.3, 4.1, 0.51, "M-04   /   SPINDLE CELL");
  for (let x of [5.55, 8.36]) {
    shadow(F, x, -5, 4, 3);
    for (let h of [0.18, 1.42, 2.66]) {
      box(F, x, h, -5.41, 2.73, 0.14, 1.8, orange);
      for (let j of [-0.62, 0.62]) {
        let a = x + j;
        box(
          F,
          a,
          h + 0.51,
          -5.4,
          1.14,
          0.83,
          1.26,
          h === 1.42 ? 0x6891b7 : 0xbc8959,
        );
        box(F, a, h + 0.52, -4.759, 0.1, 0.8, 0.012, 0xedd5a3);
        box(
          F,
          a + 0.32,
          h + 0.55,
          -4.749,
          0.31,
          0.21,
          0.014,
          white.replace("ce", "ff"),
        );
      }
    }
    for (let j of [-1, 1])
      for (let k of [-1, 1])
        box(F, x + j * 1.31, 1.88, -5.41 + k * 0.86, 0.09, 3.7, 0.09, blue);
  }
  sign(F, 6.95, 3.87, -4.48, 3.8, 0.48, "PARTS STORE    /    B");
  shadow(F, 0, 0, 25, 3.7);
  box(F, 0, 0.77, 0, 17.6, 0.17, 1.44, black);
  for (let i = -17; i <= 17; i++)
    cyl(F, i * 0.5, 0.882, 0, 0.103, 1.33, steel).rotation.x = Math.PI / 2;
  for (let j of [-1, 1]) {
    box(F, 0, 0.86, j * 0.74, 17.72, 0.28, 0.1, light);
    box(F, 0, 0.76, j * 0.801, 17.74, 0.052, 0.03, blue);
    for (let i = -8; i <= 8; i += 2) {
      box(F, i, 0.42, j * 0.59, 0.14, 0.84, 0.14, dark);
      box(F, i, 0.1, j * 0.59, 0.26, 0.14, 0.29, gold);
    }
  }
  let pallets = Array.from({ length: 8 }, (_, i) => {
    let g = group(s, 0, 1, 0);
    box(g, 0, 0.042, 0, 1.15, 0.08, 1.01, blue);
    box(g, 0, 0.18, 0, 0.84, 0.19, 0.72, steel);
    for (let j of [-1, 1]) {
      cyl(g, j * 0.24, 0.3, 0, 0.155, 0.1, light);
      cyl(g, j * 0.24, 0.355, 0, 0.086, 0.02, dark);
    }
    return g;
  });
  function robot(x, z, phase) {
    let base = group(F, x, 0, z);
    shadow(base, 0, 0, 3.5, 3.2);
    box(base, 0, 0.17, 0, 1.6, 0.26, 1.36, black);
    box(base, 0, 0.36, 0, 1.38, 0.15, 1.15, orange);
    cyl(base, 0, 0.57, 0, 0.57, 0.33, dark);
    cyl(base, 0, 0.76, 0, 0.54, 0.09, orange);
    let pivot = group(s, x, 0.84, z);
    cyl(pivot, 0, 0.19, 0, 0.44, 0.41, orange);
    let shoulder = group(pivot, 0, 0.46, 0),
      elbow = group(shoulder, 0, 1.48, 0),
      wrist = group(elbow, 0, 1.57, 0);
    for (let [g, len, w] of [
      [shoulder, 1.48, 0.39],
      [elbow, 1.57, 0.31],
    ]) {
      box(g, 0, len / 2, 0, w, len, w * 1.25, orange);
      box(g, 0, len * 0.55, w * 0.64, w * 0.51, len * 0.46, 0.026, dark);
      for (let j of [-1, 1]) {
        cyl(g, j * w * 0.56, 0, 0, w * 0.86, 0.19, orange).rotation.z =
          Math.PI / 2;
        cyl(g, j * (w * 0.56 + 0.12), 0, 0, w * 0.6, 0.06, dark).rotation.z =
          Math.PI / 2;
        cyl(
          g,
          j * (w * 0.56 + 0.159),
          0,
          0,
          w * 0.34,
          0.039,
          steel,
        ).rotation.z = Math.PI / 2;
      }
      cyl(g, w * 0.66, len * 0.53, -0.23, 0.054, len * 0.67, steel);
    }
    ball(wrist, 0, 0, 0, 0.24, 0.23, 0.24, orange);
    cyl(wrist, 0, -0.25, 0, 0.145, 0.29, black);
    box(wrist, 0, -0.44, 0, 0.47, 0.09, 0.22, steel);
    let jaws = [-1, 1].map((j) =>
      box(wrist, j * 0.19, -0.55, 0, 0.056, 0.2, 0.16, dark),
    );
    return (t) => {
      let u = t * 1.62 + phase,
        dx = 0.84 * Math.sin(u),
        dz = -z,
        dy = 1.12 + 0.37 * Math.cos(u),
        dist = Math.hypot(dx, dz);
      pivot.rotation.y = Math.atan2(dx, dz);
      let bend = Math.acos(
        T.MathUtils.clamp(
          (dist ** 2 + dy ** 2 - 1.48 ** 2 - 1.57 ** 2) / (2 * 1.48 * 1.57),
          -1,
          1,
        ),
      );
      shoulder.rotation.x =
        Math.atan2(dist, dy) -
        Math.atan2(1.57 * Math.sin(bend), 1.48 + 1.57 * Math.cos(bend));
      elbow.rotation.x = bend;
      wrist.rotation.x = -bend - shoulder.rotation.x;
      jaws.forEach(
        (m, j) => (m.position.x = (j ? 1 : -1) * (0.15 + 0.052 * Math.cos(u))),
      );
    };
  }
  const arms = [
    robot(-5.7, -2.13, 0.1),
    robot(-2.9, 2.16, 2.1),
    robot(3.76, -2.12, 4),
    robot(5.18, 2.21, 1.2),
  ];
  const mill = group(F, 0.34, 0, 0);
  shadow(mill, 0, 0, 6.4, 5.9);
  for (let j of [-1, 1]) {
    box(mill, j * 1.44, 1.76, -1.01, 0.45, 3.45, 1.72, light);
    box(mill, j * 1.44, 2.45, 0.31, 0.43, 1.96, 1.19, light);
    box(mill, j * 1.41, 0.49, 1.22, 0.56, 0.94, 0.94, blue);
    box(mill, j * 1.43, 2.46, 0.926, 0.29, 1.91, 0.05, blue);
  }
  box(mill, 0, 1.7, -1.32, 2.7, 3.31, 0.18, dark);
  box(mill, 0, 3.51, 0, 3.59, 0.42, 2.57, light);
  box(mill, 0, 3.77, 0, 3.25, 0.12, 2.26, blue);
  box(mill, 0, 3.31, 1.29, 3.3, 0.07, 0.05, teal);
  sign(mill, 0, 3.57, 1.31, 2.7, 0.33, "M–04    /    CNC");
  box(mill, 0, 0.49, 1.23, 3.47, 0.94, 0.87, blue);
  box(mill, 0, 1.91, 1.05, 2.34, 1.83, 0.036, glass);
  for (let j of [-1, 1])
    box(mill, j * 1.18, 1.98, 1.08, 0.075, 2.1, 0.08, black);
  box(mill, 0, 3.02, 0, 1.06, 0.69, 0.91, steel);
  let spindle = group(s, 0.34, 2.51, 0);
  cyl(spindle, 0, 0, 0, 0.38, 0.65, orange);
  cyl(spindle, 0, -0.4, 0, 0.24, 0.33, dark);
  cyl(spindle, 0, -0.65, 0, 0.085, 0.29, light);
  const readout = screen(mill, 0, 0.5, 1.7, 1.48, 0.74);
  cyl(mill, 1.41, 4.04, 0.54, 0.068, 0.64, black);
  let beacon = cyl(s, 1.75, 4.39, 0.54, 0.118, 0.29, teal);
  let gate = group(F, 7.23, 0, 0);
  for (let j of [-1, 1]) box(gate, 0, 1.18, j * 0.99, 0.44, 2.36, 0.23, blue);
  box(gate, 0, 2.4, 0, 0.7, 0.29, 2.24, light);
  box(gate, 0, 2.21, 0, 0.42, 0.07, 1.76, teal);
  sign(gate, 0, 2.67, 1.11, 1.9, 0.48, "QA   /   03", teal);
  let laser = box(
    s,
    7.2,
    1.63,
    0,
    0.023,
    0.94,
    1.34,
    new T.MeshBasicMaterial({
      color: 0x32ffe0,
      transparent: true,
      opacity: 0.33,
    }),
  );
  function barrier(x, z, w) {
    for (let j of [-1, 1]) {
      box(F, x + (j * w) / 2, 0.64, z, 0.085, 1.25, 0.09, gold);
      box(F, x + (j * w) / 2, 0.09, z, 0.23, 0.18, 0.23, black);
    }
    for (let y of [0.43, 1.19]) box(F, x, y, z, w, 0.07, 0.08, gold);
    for (let a = -w / 2; a < w / 2; a += 0.18)
      box(F, x + a, 0.76, z, 0.016, 0.75, 0.018, black);
  }
  barrier(-5.89, 2.95, 3.72);
  barrier(4.5, 3, 3.95);
  barrier(0.44, 2.91, 2.02);
  for (let x of [-8.5, 8.55]) {
    box(F, x, 0.78, 2.34, 0.24, 1.55, 0.24, gold);
    box(F, x, 1.38, 2.34, 0.34, 0.34, 0.34, dark);
    ball(F, x, 1.37, 2.54, 0.092, 0.092, 0.08, red);
  }
  for (let j of [-1, 1]) {
    let z = 4.87 + j * 0.83;
    for (let x = -9; x < 9; x += 0.66)
      box(F, x, 0.038, z, 0.43, 0.01, 0.049, "#8acfd4");
    for (let x = -8; x < 9; x += 4)
      for (let k of [-1, 1])
        box(F, x, 0.042, z + k * 0.19, 0.51, 0.01, 0.09, light).rotation.y =
          j * k * 0.85;
  }
  let carts = [0, 1].map((i) => {
    let g = group(s);
    shadow(g, 0, 0, 3.1, 1.84);
    box(g, 0, 0.28, 0, 1.76, 0.35, 1.04, gold);
    box(g, 0, 0.5, 0, 1.6, 0.12, 1, dark);
    for (let j of [-1, 1]) {
      box(g, j * 0.89, 0.3, 0, 0.035, 0.09, 0.81, teal);
      for (let k of [-1, 1])
        cyl(g, j * 0.59, 0.17, k * 0.51, 0.162, 0.12, black).rotation.x =
          Math.PI / 2;
    }
    box(g, 0, 0.76, 0, 1.22, 0.4, 0.84, blue);
    for (let k = -1; k <= 1; k++)
      box(g, k * 0.41, 0.78, 0, 0.046, 0.43, 0.87, steel);
    sign(g, 0, 0.77, 0.426, 0.73, 0.25, "AGV 0" + (i + 1));
    return g;
  });
  const engineers = [];
  function engineer(x, z, y = 0, turn = 0) {
    let g = group(F, x, y, z);
    g.rotation.y = turn;
    shadow(g, 0, 0, 1.35, 1.1);
    for (let j of [-1, 1]) {
      cyl(g, j * 0.14, 0.48, 0, 0.108, 0.83, dark);
      ball(g, j * 0.14, 0.09, 0.06, 0.126, 0.089, 0.2, black);
      beam(g, [j * 0.29, 1.4, 0], [j * 0.33, 1.12, 0.14], 0.15, blue);
      beam(g, [j * 0.33, 1.12, 0.14], [j * 0.19, 1.23, 0.36], 0.13, blue);
      ball(g, j * 0.19, 1.23, 0.36, 0.085, 0.078, 0.078, 0xb77d5d);
    }
    ball(g, 0, 1.18, 0, 0.315, 0.44, 0.208, blue);
    cyl(g, 0, 1.25, 0, 0.278, 0.45, 0xffaa18);
    for (let j of [-1, 1])
      box(g, j * 0.12, 1.28, 0.257, 0.046, 0.42, 0.028, light);
    cyl(g, 0, 1.17, 0, 0.286, 0.059, light);
    const head = group(s, x, y + 1.54, z);
    engineers.push({ head, turn });
    ball(head, 0, 0.165, 0.02, 0.172, 0.222, 0.17, 0xbf8867);
    ball(head, 0, 0.3, 0, 0.206, 0.136, 0.22, light);
    cyl(head, 0, 0.27, 0.043, 0.238, 0.042, light);
    box(head, 0, 0.18, 0.173, 0.29, 0.068, 0.052, dark);
    box(head, 0, 0.19, 0.201, 0.23, 0.016, 0.008, steel);
    ball(head, 0, 0.09, 0.177, 0.032, 0.026, 0.035, 0xb77d5d);
    ball(head, 0, 0.054, 0.155, 0.04, 0.007, 0.01, 0x613731);
    box(g, 0, 1.29, 0.392, 0.4, 0.27, 0.035, black).rotation.x = -0.27;
  }
  engineer(-6.2, -5.34, 0.44);
  engineer(-1.05, 2.34, 0, 0.49);
  engineer(8.36, -2.43, 0, -0.69);
  for (let i = 0; i < 4; i++) {
    let a = group(F, -8.75, 0, 2.2 - i * 1.48);
    box(a, 0, 0.49, 0, 1.12, 0.86, 1.21, blue);
    box(a, 0, 0.96, 0, 1.19, 0.16, 1.28, steel);
  }
  // Static fixtures share draw calls. Dynamic joints stay independent.
  F.updateMatrixWorld(true);
  let batches = new Map();
  F.traverse((m) => {
    if (!m.isMesh || m.material.map || m.material.transparent) return;
    let key = m.geometry.uuid + m.material.uuid;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(m);
  });
  for (let list of batches.values())
    if (list.length >= 2) {
      let batch = new T.InstancedMesh(
        list[0].geometry,
        list[0].material,
        list.length,
      );
      list.forEach((m, j) => {
        batch.setMatrixAt(j, m.matrixWorld);
        m.removeFromParent();
      });
      s.add(batch);
    }
  const anchors = [
    [-1.05, 2.2, 2.34],
    [0.34, 4.64, 0],
    [-5.7, 3.57, -2.13],
    [7.23, 3.1, 0],
    [6.95, 4.22, -5.2],
    [4.8, 2.5, 2.3],
  ].map((q) => new V(...q));
  let points = [
    [0, 1, 0, 29, 0.31, 0.6],
    [0.3, 2, 0, 9, 0.36, 0.29],
    [-5, 0.99, -0.13, 10, 0.68, 0.45],
    [7.1, 1.1, 0.19, 8, 0.72, 0.33],
    [6.7, 1.85, -5, 9, 0.1, 0.29],
    [4.8, 1.42, 1.48, 9, 0.41, 0.37],
    [-6.2, 1.64, -4.4, 8.7, 0.12, 0.29],
    [0, 1, 4.7, 10, 0.45, 0.28],
    [0.48, 3.6, -6.4, 9, 0, 0.31],
  ];
  view.innerHTML = [
    "Factory overview",
    "M-04 · Spindle",
    "Robot assembly",
    "Quality gate",
    "Parts store",
    "Safety perimeter",
    "Control room",
    "AGV route",
    "Line dashboard",
  ]
    .map((n) => "<option>" + n + "</option>")
    .join("");
  let pins = anchors.map((p, i) => {
    let el = document.createElement("button");
    el.textContent = [
      "Engineer",
      "M-04",
      "Assembly",
      "QA 03",
      "Stores",
      "Safety",
    ][i];
    el.style.setProperty("--tone", colors[i]);
    el.onclick = () => {
      set(i || 6);
      inspect(i);
    };
    labels.append(el);
    return el;
  });
  let active = 0,
    angle = 0.31,
    elev = 0.6,
    dist = 29,
    focus = new V(0, 1, 0),
    look = focus.clone(),
    quality = 1,
    film = false,
    anchor = null,
    speaker = 0,
    paused = false,
    held = false,
    alarm = false,
    clock = 0,
    work = 0,
    prev = 0,
    drag,
    last = 0,
    frames = 0;
  function resize() {
    let w = scene.clientWidth,
      h = scene.clientHeight;
    c.aspect = w / h;
    r.setPixelRatio(quality);
    r.setSize(w, h);
    c.updateProjectionMatrix();
  }
  function set(i) {
    let [x, y, z, d, a, e] = points[i];
    focus.set(x, y, z);
    angle = a;
    elev = e;
    dist = d;
    active = view.selectedIndex = i;
  }
  view.onchange = () => set(view.selectedIndex);
  home.onclick = () => set(0);
  function zoom(n) {
    dist = T.MathUtils.clamp(dist + n, 4, 50);
  }
  minus.onclick = () => zoom(1.6);
  plus.onclick = () => zoom(-1.6);
  scene.addEventListener("wheel", (e) => {
    if (!film) zoom(Math.sign(e.deltaY));
  });
  scene.onpointerdown = (e) => {
    if (!film) drag = e;
  };
  scene.onpointermove = (e) => {
    if (drag && !film) {
      angle -= (e.clientX - drag.clientX) * 0.006;
      elev = T.MathUtils.clamp(
        elev + (e.clientY - drag.clientY) * 0.006,
        0.12,
        1.48,
      );
      drag = e;
    }
  };
  window.addEventListener("pointerup", () => (drag = null));
  window.addEventListener("pointercancel", () => (drag = null));
  new ResizeObserver(resize).observe(scene);
  resize();
  function update(state) {
    held = state.isolated;
    alarm = state.alarm;
    let history = state.samples.map((x) => x.vibration),
      value = history.at(-1)?.toFixed(2) ?? "—",
      stage = gates[state.step];
    beacon.material = mat(alarm ? red : teal);
    board(
      "JB    /    LINE A",
      held ? "LINE HOLD" : "PRODUCTION",
      stage,
      history,
      alarm,
    );
    readout("M-04", value + " mm/s", "RMS · simulated", history, alarm);
    consoles[0]("A17", state.count + " units", "Assembly");
    consoles[1]("M-04", value + " mm/s", stage, history, alarm);
    consoles[2]("BR-04", state.stock + " kits", "Store");
    pins[1].style.setProperty("--tone", alarm ? red : teal);
  }
  function frame(t) {
    requestAnimationFrame(frame);
    if (
      panel.open ||
      setup.open ||
      document.hidden ||
      (film && paused && document.getElementById("closing"))
    )
      return;
    let dt = Math.min(0.1, (t - prev) * 0.001);
    prev = t;
    if (!paused) {
      clock += dt;
      if (!held) work += dt;
    }
    engineers.forEach(({ head, turn }, j) => {
      head.rotation.y = turn + Math.sin(clock * 0.94 + j) * 0.22;
      head.rotation.x = 0.18 + 0.12 * Math.sin(clock * 1.36 + j);
    });
    let width = scene.clientWidth,
      height = scene.clientHeight,
      portrait = height > width;
    let offset = portrait ? 0 : film ? width * 0.15 : card.offsetWidth + 18;
    c.setViewOffset(
      width,
      height,
      -offset * 0.5,
      portrait ? height * (film ? 0.11 : 0.14) : 0,
      width,
      height,
    );
    let d =
      dist * Math.max(1, ((active ? 0.86 : 1.54) * height) / (width - offset));
    let pos = new V(
      Math.sin(angle) * Math.cos(elev),
      Math.sin(elev),
      Math.cos(angle) * Math.cos(elev),
    )
      .multiplyScalar(d)
      .add(focus);
    if (!film || !paused) {
      let alpha = frames || last ? 1 - Math.exp(-dt * 3.3) : 1;
      c.position.lerp(pos, alpha);
      look.lerp(focus, alpha);
    }
    c.lookAt(look);
    c.updateMatrixWorld();
    arms.forEach((a) => a(work));
    spindle.position.y = 2.51 + 0.14 * Math.sin(work * 3);
    laser.position.x = 7.22 + 0.24 * Math.sin(work * 3);
    pallets.forEach(
      (g, j) => (g.position.x = ((j * 2.2 + work * 0.73) % 17.6) - 8.8),
    );
    carts.forEach((g, j) => {
      let u = (clock * 0.98 + j * 18) % 36;
      g.position.x =
        u < 16
          ? -8 + u
          : u < 18
            ? 8 + Math.sin(((u - 16) * Math.PI) / 2) * 0.83
            : u < 34
              ? 8 - (u - 18)
              : -8 - Math.sin(((u - 34) * Math.PI) / 2) * 0.83;
      g.position.z =
        4.87 -
        0.83 *
          (u < 16
            ? 1
            : u < 18
              ? Math.cos(((u - 16) * Math.PI) / 2)
              : u < 34
                ? -1
                : -Math.cos(((u - 34) * Math.PI) / 2));
      g.rotation.y =
        u < 16
          ? 0
          : u < 18
            ? (-(u - 16) * Math.PI) / 2
            : u < 34
              ? -Math.PI
              : -Math.PI - ((u - 34) * Math.PI) / 2;
    });
    const faces = anchors.map((p, i) => {
      let q = p.clone().project(c),
        x = ((q.x + 1) * width) / 2,
        y = ((1 - q.y) * height) / 2,
        el = pins[i];
      el.hidden =
        film ||
        portrait ||
        active !== 0 ||
        i === 0 ||
        i === 5 ||
        x < offset + 10 ||
        x > width - 48 ||
        y < 40 ||
        y > height - 45;
      el.style.left = x + "px";
      el.style.top = y + "px";
      if (i === speaker && !film) {
        bubble.style.left = Math.max(147, Math.min(width - 147, x)) + "px";
        bubble.style.top =
          Math.max(145, Math.min(height * 0.69, y - 28)) + "px";
      }
      return {
        x,
        y,
        r: height * 0.06,
        visible: Math.abs(q.z) < 1,
        monitor: [x, y, 0],
      };
    });
    if (film) anchor(faces, speaker);
    r.render(s, c);
    frames++;
    if (t - last > 1000) {
      fps.textContent = Math.round((1000 * frames) / (t - last)) + " fps";
      frames = 0;
      last = t;
    }
  }
  requestAnimationFrame(frame);
  return {
    update,
    set,
    resize,
    pause(v) {
      paused = v;
    },
    quality(v) {
      quality = v;
      resize();
    },
    talk(i) {
      speaker = i;
    },
    cinema(fn) {
      anchor = fn;
      film = !!fn;
      set(0);
      resize();
    },
    shot(b, motion) {
      speaker = b.i;
      set(motion ? b.cam : 0);
      update(b.state);
    },
    spatial(i) {
      let v = anchors[i].clone().project(c);
      return { pan: T.MathUtils.clamp(v.x, -0.9, 0.9), gain: 0.85 };
    },
  };
}
