import * as THREE from "three";
import { t } from "./i18n.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { ZONES, BOTS } from "./data.js";
import { box, makeCatHead, makeCatTail, makeCrown } from "./cat.js";

const STATUS_DOT = { working: "#3ecf8e", idle: "#e5b95c", scheduled: "#6db3ec" };
const SCREEN = { working: 0x2a9d6c, idle: 0x101623, scheduled: 0xf7efdb };

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const plateTex = (bot) =>
  canvasTex(512, 112, (x, w, h) => {
    x.fillStyle = bot.featured || bot.president ? "#ffb020" : "#221a2e";
    x.fillRect(0, 0, w, h);
    x.fillStyle = STATUS_DOT[bot.status];
    x.beginPath();
    x.arc(42, 56, 15, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = bot.featured || bot.president ? "#241a20" : "#f7f2e7";
    x.font = "800 50px monospace";
    x.textBaseline = "middle";
    x.fillText(bot.name.toUpperCase(), 74, 58, 420);
  });

const zTex = canvasTex(128, 128, (x) => {
  x.font = "900 92px monospace";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillStyle = "#5b8cff";
  x.fillText("Z", 64, 68);
});

const clockTex = canvasTex(256, 256, (x) => {
  x.beginPath();
  x.arc(128, 128, 104, 0, Math.PI * 2);
  x.fillStyle = "#fff";
  x.fill();
  x.lineWidth = 11;
  x.strokeStyle = "#221c15";
  x.stroke();
  x.lineWidth = 9;
  x.lineCap = "round";
  x.beginPath();
  x.moveTo(128, 128);
  x.lineTo(174, 94);
  x.moveTo(128, 128);
  x.lineTo(142, 62);
  x.stroke();
});

const signTex = (text) =>
  canvasTex(1024, 192, (x, w, h) => {
    x.fillStyle = "#fffdf8";
    x.fillRect(0, 0, w, h);
    x.fillStyle = "#221c15";
    x.font = "900 96px monospace, sans-serif";
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(text.toUpperCase(), w / 2, h / 2, w - 60);
  });

const skyTex = canvasTex(1024, 512, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#5db9f5"); g.addColorStop(0.6, "#a5ddff"); g.addColorStop(1, "#e2f7ff");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.beginPath(); x.arc(838, 88, 42, 0, Math.PI * 2); x.fillStyle = "#ffd93b"; x.fill();
  x.fillStyle = "rgba(255,255,255,0.95)";
  [[190, 92, 1], [520, 150, 0.7], [700, 66, 0.55]].forEach(([cx, cy, k]) => {
    x.beginPath();
    x.ellipse(cx, cy, 62 * k, 24 * k, 0, 0, Math.PI * 2);
    x.ellipse(cx - 42 * k, cy + 7 * k, 40 * k, 17 * k, 0, 0, Math.PI * 2);
    x.ellipse(cx + 46 * k, cy + 6 * k, 44 * k, 18 * k, 0, 0, Math.PI * 2);
    x.fill();
  });
  x.fillStyle = "#a8d4f0";
  [[0, 120], [90, 190], [210, 140], [330, 220], [470, 150], [600, 200], [730, 130], [880, 170]].forEach(([bx, bh]) => x.fillRect(bx, h - bh, 130, bh));
});

const windowTex = canvasTex(256, 160, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#79c8ff"); g.addColorStop(1, "#e8faff");
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.beginPath(); x.arc(208, 38, 19, 0, Math.PI * 2); x.fillStyle = "#ffd93b"; x.fill();
  x.fillStyle = "#a8d4f0"; x.fillRect(0, 128, 70, 32); x.fillRect(96, 112, 56, 48); x.fillRect(178, 122, 78, 38);
});

const wallSignTex = canvasTex(1024, 192, (x, w, h) => {
  x.fillStyle = "#ffb020"; x.fillRect(0, 0, w, h);
  x.strokeStyle = "#241a20"; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20);
  x.fillStyle = "#241a20"; x.font = "900 96px monospace, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle";
  x.fillText("HERMES CLI", w / 2, h / 2 + 4, w - 60);
});

const screenCache = {};
function screenTex(status) {
  return screenCache[status] || (screenCache[status] = canvasTex(256, 160, (x, w, h) => {
    if (status === "working") {
      x.fillStyle = "#0d2f22"; x.fillRect(0, 0, w, h);
      [150, 96, 178, 70, 132, 88].forEach((len, i) => { x.fillStyle = ["#3ecf8e", "#2a9d6c", "#57e6a3"][i % 3]; x.fillRect(18, 16 + i * 22, len, 9); });
    } else if (status === "idle") {
      x.fillStyle = "#101623"; x.fillRect(0, 0, w, h);
      x.fillStyle = "#dfe8ff";
      [[30, 30], [70, 90], [120, 36], [160, 110], [46, 128], [220, 120]].forEach(([a, b]) => x.fillRect(a, b, 3, 3));
      x.beginPath(); x.arc(198, 54, 22, 0, Math.PI * 2); x.fillStyle = "#aebfe0"; x.fill();
      x.beginPath(); x.arc(209, 45, 19, 0, Math.PI * 2); x.fillStyle = "#101623"; x.fill();
    } else {
      x.fillStyle = "#f7efdb"; x.fillRect(0, 0, w, h);
      x.fillStyle = "#e4572e"; x.fillRect(0, 0, w, 30);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) { x.fillStyle = r === 1 && c === 2 ? "#6db3ec" : "#c9d8ea"; x.fillRect(16 + c * 46, 46 + r * 36, 34, 26); }
    }
  }));
}

function deskItem(parent, kind, x) {
  if (kind === 0) { box(0.34, 0.3, 0.34, 0xb0562f, x, 1.65, 0.15, parent); box(0.6, 0.45, 0.6, 0x3da367, x, 2.0, 0.15, parent); }
  else if (kind === 1) box(0.3, 0.32, 0.3, 0xd43d2a, x, 1.66, 0.2, parent);
  else { box(0.55, 0.13, 0.4, 0xd43d2a, x, 1.57, 0.15, parent); box(0.48, 0.11, 0.36, 0x2f6fd0, x, 1.7, 0.15, parent); }
}

export function createScene(container, { onHover, onSelect, onFrame }) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2) * 0.75);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9fdcff);
  const camera = new THREE.PerspectiveCamera(40, 1.6, 0.1, 400);
  camera.position.set(0, 27, 41);
  camera.lookAt(0, 0, -1.5);

  /* drag to rotate, scroll or pinch to zoom */
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, 0, -1.5);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 18;
  controls.maxDistance = 70;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;
  controls.update();

  scene.add(new THREE.HemisphereLight(0xcfeeff, 0xffe3b3, 1.6));
  const sun = new THREE.DirectionalLight(0xfff2d9, 1.6);
  sun.position.set(22, 32, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 30, bottom: -26, near: 1, far: 90 });
  scene.add(sun);

  /* environment */
  const grass = new THREE.Mesh(new THREE.CircleGeometry(170, 40), new THREE.MeshLambertMaterial({ color: 0x8fd07f }));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -2.32;
  scene.add(grass);
  box(56.5, 0.9, 40.5, 0xffb84d, 0, -1.85, 0, scene, false);
  box(54, 2, 38, 0xf6e7c8, 0, -1, 0, scene, false);
  box(54, 6, 0.7, 0xfff6e3, 0, 3, -18.2, scene, false);

  const signMats = [];
  Object.entries(ZONES).forEach(([key, z]) => {
    box(z.w, 0.2, z.d, z.color, z.cx, 0.1, z.cz, scene, false);
    const sw = 7;
    const sg = new THREE.Group();
    sg.position.set(z.cx, 0, key === "hermes" ? z.cz + z.d / 2 + 0.8 : z.cz - z.d / 2 + 1.2);
    [-1, 1].forEach((k) => box(0.18, 2.1, 0.18, 0x6b4a2f, k * (sw / 2 - 0.4), 1.05, 0, sg));
    box(sw + 0.25, 1.75, 0.14, 0x221c15, 0, 2.25, 0, sg);
    const boardMat = new THREE.MeshBasicMaterial({ map: signTex(t("zone." + key)) });
    signMats.push([key, boardMat]);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(sw, 1.55), boardMat);
    board.position.set(0, 2.25, 0.09);
    sg.add(board);
    scene.add(sg);
  });

  const sph = (r, color, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), new THREE.MeshLambertMaterial({ color }));
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(170, 62), new THREE.MeshBasicMaterial({ map: skyTex, fog: false }));
  sky.position.set(0, 17, -48);
  scene.add(sky);
  scene.fog = new THREE.Fog(0xcfeeff, 95, 230);
  [-21.5, -10, 10, 21.5].forEach((wx) => {
    box(7.6, 4, 0.18, 0x8a6d4a, wx, 3.4, -17.8, scene, false);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5), new THREE.MeshBasicMaterial({ map: windowTex }));
    win.position.set(wx, 3.4, -17.68);
    scene.add(win);
  });
  box(11.6, 2.5, 0.18, 0x221c15, 0, 4.35, -17.8, scene, false);
  const wallSign = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.1), new THREE.MeshBasicMaterial({ map: wallSignTex }));
  wallSign.position.set(0, 4.35, -17.68);
  scene.add(wallSign);

  const clouds = [[-22, 18, -30], [16, 21, -34], [32, 15.5, -27]].map(([x, y, z]) => {
    const c = new THREE.Group();
    sph(2.6, 0xffffff, 0, 0, 0, c); sph(1.8, 0xffffff, 2.4, -0.4, 0, c); sph(1.5, 0xffffff, -2.3, -0.5, 0, c);
    c.position.set(x, y, z);
    c.userData.baseX = x;
    scene.add(c);
    return c;
  });
  [[-31, -8], [31, -6], [-29, 12], [30, 13], [-25, -22], [25, -23], [34, -16], [-34, -15]].forEach(([x, z]) => {
    const tr = new THREE.Group();
    tr.position.set(x, -2.3, z);
    box(0.8, 2.4, 0.8, 0x8a5a33, 0, 1.2, 0, tr);
    sph(1.9, 0x58b368, 0, 3.4, 0, tr); sph(1.3, 0x3f9e57, 1.25, 2.6, 0.3, tr); sph(1.1, 0x6cc47c, -1.2, 2.7, -0.2, tr);
    scene.add(tr);
  });

  /* president room extras: rug, sofa, lamp, plants */
  const rug = new THREE.Mesh(new THREE.CircleGeometry(5.4, 36), new THREE.MeshLambertMaterial({ color: 0xf2b134 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.23, -12.2);
  scene.add(rug);
  const sofa = new THREE.Group();
  sofa.position.set(-6.9, 0.2, -14.2);
  sofa.rotation.y = 0.45;
  box(3, 0.75, 1.3, 0xef6f53, 0, 0.55, 0, sofa); box(3, 1.15, 0.35, 0xef6f53, 0, 1.25, -0.5, sofa);
  box(0.4, 0.55, 1.3, 0xe4572e, -1.45, 0.95, 0, sofa); box(0.4, 0.55, 1.3, 0xe4572e, 1.45, 0.95, 0, sofa);
  scene.add(sofa);
  const lamp = new THREE.Group();
  lamp.position.set(7.6, 0.2, -15.2);
  box(0.6, 0.12, 0.6, 0x6b4a2f, 0, 0.06, 0, lamp); box(0.14, 2.8, 0.14, 0x6b4a2f, 0, 1.45, 0, lamp);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  bulb.position.set(0, 3.0, 0);
  lamp.add(bulb);
  scene.add(lamp);
  [-8.9, 8.9].forEach((px) => {
    const pl = new THREE.Group();
    pl.position.set(px, 0.2, -9.8);
    box(1, 0.95, 1, 0xb0562f, 0, 0.48, 0, pl);
    sph(0.88, 0x3da367, 0, 1.75, 0, pl); sph(0.6, 0x58b368, 0.55, 1.35, 0.2, pl);
    scene.add(pl);
  });

  /* workers */
  function makeWorker(bot, idx) {
    const W = bot.president ? 6.4 : 3.6;
    const g = new THREE.Group();
    g.position.set(bot.pos[0], 0.2, bot.pos[1]);
    g.scale.setScalar(bot.president ? 1.16 : 1);

    const ringMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(W * 0.62, W * 0.62 + 0.35, 40), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.07, 0.5);
    ring.visible = false;
    g.add(ring);

    /* desk, monitor, chair */
    box(W, 0.16, 1.8, 0x9a6a3d, 0, 1.42, 0, g);
    box(W, 0.75, 0.08, 0x7c5330, 0, 1.0, 0.88, g);
    [-1, 1].forEach((s) => box(0.15, 1.36, 0.15, 0x5f4125, s * (W / 2 - 0.28), 0.68, 0, g));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.7, 0.62), new THREE.MeshBasicMaterial({ map: plateTex(bot) }));
    plate.position.set(0, 1.02, 0.93);
    g.add(plate);
    box(1.75, 1.1, 0.07, 0x2b3245, 0, 2.15, -0.42, g);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.58, 0.94), new THREE.MeshBasicMaterial({ map: screenTex(bot.status) }));
    screen.position.set(0, 2.15, -0.38);
    g.add(screen);
    box(1.6, 0.16, 1.5, 0x3c4356, 0, 1.02, 1.62, g);
    box(1.6, 1.8, 0.16, 0x3c4356, 0, 1.95, 2.32, g);

    deskItem(g, idx % 3, W / 2 - 0.62);
    if (bot.president) box(W + 0.15, 0.09, 1.95, 0xe8a00c, 0, 1.33, 0, g);

    /* cat body */
    const upper = new THREE.Group();
    upper.position.set(0, 1.3, 1.05);
    g.add(upper);
    const { head, fur } = makeCatHead(bot.status, idx);
    box(1.5, 1.4, 0.85, bot.color, 0, 0.62, 0, upper);
    box(0.7, 0.9, 0.05, "#fff7ea", 0, 0.55, 0.45, upper, false);
    box(1.5, 0.16, 0.9, fur[1], 0, 1.25, 0, upper);
    box(0.16, 0.16, 0.1, 0xffd23b, 0, 1.18, 0.48, upper, false);
    head.position.set(0, 1.32, 0);
    upper.add(head);

    const arms = [-1, 1].map((s) => {
      const arm = new THREE.Group();
      arm.position.set(s * 0.93, 1.12, -0.1);
      arm.rotation.x = -0.5;
      box(0.34, 0.34, 1.05, bot.color, 0, 0, -0.42, arm);
      box(0.32, 0.28, 0.32, fur[0], 0, 0, -0.98, arm);
      upper.add(arm);
      return arm;
    });

    const tail = makeCatTail(fur);
    tail.position.set(0.7, 0.9, 2.6);
    g.add(tail);

    let crown = null;
    if (bot.featured) {
      crown = makeCrown();
      crown.scale.setScalar(0.6);
      crown.position.set(0, 2.28, 0);
      upper.add(crown);
    }

    const zzz = [];
    if (bot.status === "idle") {
      for (let k = 0; k < 3; k++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, opacity: 0, depthWrite: false }));
        g.add(s);
        zzz.push(s);
      }
    }
    let clock = null;
    if (bot.status === "scheduled") {
      clock = new THREE.Sprite(new THREE.SpriteMaterial({ map: clockTex, transparent: true }));
      clock.scale.set(1.05, 1.05, 1);
      clock.position.set(1.95, 4.3, 0.3);
      g.add(clock);
    }

    const anchor = new THREE.Object3D();
    anchor.position.set(0, 4.15, 0.5);
    g.add(anchor);
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(W + 1.1, 4.6, 4.8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    proxy.position.set(0, 2.2, 0.5);
    proxy.userData.botId = bot.id;
    g.add(proxy);
    scene.add(g);
    return { bot, group: g, ring, ringMat, upper, arms, tail, crown, zzz, clock, anchor, proxy, phase: idx * 1.37 };
  }

  const views = BOTS.map(makeWorker);
  const byId = Object.fromEntries(views.map((v) => [v.bot.id, v]));
  let selected = null;
  let hovered = null;

  function updateRings() {
    views.forEach((v) => {
      const sel = selected === v.bot.id;
      v.ring.visible = sel || hovered === v.bot.id;
      v.ringMat.color.setHex(sel ? 0xff7a1a : 0xffffff);
    });
  }

  /* picking */
  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let active = false;
  let down = null;
  const dom = renderer.domElement;
  const setPointer = (e) => {
    const r = dom.getBoundingClientRect();
    pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    active = true;
  };
  const pick = () => {
    if (!active) return null;
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(views.map((v) => v.proxy), false)[0];
    return hit ? hit.object.userData.botId : null;
  };
  dom.addEventListener("pointermove", (e) => e.pointerType !== "touch" && setPointer(e));
  dom.addEventListener("pointerleave", () => {
    active = false;
    hovered = null;
    updateRings();
    onHover(null);
  });
  dom.addEventListener("pointerdown", (e) => (down = [e.clientX, e.clientY]));
  dom.addEventListener("click", (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    setPointer(e);
    onSelect(pick());
  });

  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  const t0 = performance.now();
  function animate() {
    requestAnimationFrame(animate);
    const t = reduced ? 1.2 : (performance.now() - t0) / 1000;
    if (active) {
      const id = pick();
      if (id !== hovered) {
        hovered = id;
        updateRings();
        onHover(id);
      }
      dom.style.cursor = id ? "pointer" : "";
    }
    views.forEach((v) => {
      const ph = v.phase;
      const s = v.bot.status;
      v.tail.rotation.z = reduced ? 0 : Math.sin(t * (s === "working" ? 3 : 1.2) + ph) * 0.2;
      if (s === "working") {
        v.upper.position.y = 1.3 + (reduced ? 0 : Math.abs(Math.sin(t * 7 + ph)) * 0.055);
        const sw = reduced ? 0 : Math.sin(t * 7 + ph) * 0.16;
        v.arms[0].rotation.x = -0.5 + sw;
        v.arms[1].rotation.x = -0.5 - sw;
      } else if (s === "idle") {
        v.upper.rotation.z = 0.09 + (reduced ? 0 : Math.sin(t * 1.3 + ph) * 0.03);
        v.zzz.forEach((sp, k) => {
          const c = reduced ? 0.2 + k * 0.3 : (t * 0.32 + k / 3 + ph * 0.13) % 1;
          sp.position.set(1.55 + c * 0.8, 3.85 + c * 1.6, 0.55);
          sp.scale.setScalar(0.55 + c * 0.75);
          sp.material.opacity = Math.sin(c * Math.PI) * 0.95;
        });
      } else if (v.clock) {
        v.clock.position.y = 4.3 + (reduced ? 0 : Math.sin(t * 2 + ph) * 0.13);
      }
      if (v.crown) v.crown.rotation.y = reduced ? 0.7 : t * 0.9 + ph;
      const p = selected === v.bot.id && !reduced ? 1 + Math.sin(t * 4) * 0.03 : 1;
      v.ring.scale.set(p, p, 1);
    });
    clouds.forEach((c, i) => (c.position.x = c.userData.baseX + (reduced ? 0 : ((t * 0.55 + i * 9) % 30) - 15)));
    controls.update();
    renderer.render(scene, camera);
    onFrame();
  }
  animate();

  return {
    refreshLabels() {
      signMats.forEach(([key, m]) => {
        m.map.dispose();
        m.map = signTex(t("zone." + key));
        m.needsUpdate = true;
      });
    },
    setStatus(id) {
      const i = views.findIndex((v) => v.bot.id === id);
      if (i < 0) return;
      scene.remove(views[i].group);
      views[i] = makeWorker(views[i].bot, i);
      byId[id] = views[i];
      updateRings();
    },
    setSelected(id) {
      selected = id;
      updateRings();
    },
    project(id) {
      const v = byId[id];
      if (!v) return null;
      const vec = new THREE.Vector3();
      v.anchor.getWorldPosition(vec).project(camera);
      return { x: (vec.x * 0.5 + 0.5) * container.clientWidth, y: (-vec.y * 0.5 + 0.5) * container.clientHeight };
    },
  };
}
