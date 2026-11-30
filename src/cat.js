import * as THREE from "three";

const matCache = {};
const geoCache = {};
export function mat(color) {
  return matCache[color] || (matCache[color] = new THREE.MeshLambertMaterial({ color }));
}
export function geo(w, h, d) {
  const key = w + "_" + h + "_" + d;
  return geoCache[key] || (geoCache[key] = new THREE.BoxGeometry(w, h, d));
}
export function box(w, h, d, color, x, y, z, parent, shadow = true) {
  const m = new THREE.Mesh(geo(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

const FURS = [
  ["#f2994a", "#c9712a"],
  ["#9aa5b1", "#6b7783"],
  ["#3a3642", "#1f1c25"],
  ["#f5f0e6", "#cfc6b4"],
  ["#d9b38c", "#a9835a"],
];

/* F/D = fur, E = inner ear, K = eye, W = eye shine, N = nose, M = mouth */
function faceRows(status) {
  const sleepy = status === "idle";
  return [
    "FF........FF",
    "FEF......FEF",
    "FEFFFFFFFFEF",
    "FFFFDFFDFFFF",
    sleepy ? "FFFFFFFFFFFF" : "FFKKFFFFKKFF",
    sleepy ? "FFKKFFFFKKFF" : "FFKWFFFFKWFF",
    "FFFFFNNFFFFF",
    "FFFFMFFMFFFF",
    "FFFFFMMFFFFF",
    "FFFFFFFFFFFF",
  ];
}

function pixelGrid(rows, palette, voxel, depth, parent) {
  const h = rows.length;
  const w = rows[0].length;
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const ch = rows[r][c];
      if (ch === ".") continue;
      const feature = ch !== "F" && ch !== "D";
      const d = feature ? depth + voxel * 0.35 : depth;
      const m = new THREE.Mesh(geo(voxel, voxel, d), mat(palette[ch]));
      m.position.set((c - w / 2 + 0.5) * voxel, (h - 1 - r + 0.5) * voxel, feature ? voxel * 0.17 : 0);
      m.castShadow = true;
      parent.add(m);
    }
  }
}

export function makeCatHead(status, idx) {
  const fur = FURS[idx % FURS.length];
  const palette = { F: fur[0], D: fur[1], E: "#ffb3c1", K: "#1b1722", W: "#ffffff", N: "#ff7d9c", M: "#3a2a2a" };
  const head = new THREE.Group();
  pixelGrid(faceRows(status), palette, 0.11, 0.8, head);
  [-1, 1].forEach((side) => {
    [-0.07, 0.03].forEach((oy, i) => {
      const wk = new THREE.Mesh(geo(0.4, 0.025, 0.025), mat("#ffffff"));
      wk.position.set(side * 0.78, 0.4 + oy, 0.45);
      wk.rotation.z = side * (i === 0 ? 0.15 : -0.1);
      head.add(wk);
    });
  });
  return { head, fur };
}

export function makeCatTail(fur) {
  const tail = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(geo(0.24, 0.3, 0.24), mat(i === 5 ? fur[1] : fur[0]));
    seg.position.set(Math.sin(i * 0.7) * 0.3, i * 0.3, 0);
    seg.castShadow = true;
    tail.add(seg);
  }
  return tail;
}

export function makeCrown() {
  const crown = new THREE.Group();
  box(1.04, 0.26, 1.04, 0xffb020, 0, 0.1, 0, crown);
  [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([x, z]) => box(0.2, 0.34, 0.2, 0xffb020, x, 0.36, z, crown));
  return crown;
}
