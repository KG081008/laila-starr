const T = THREE,
  canvas = document.querySelector("#stage"),
  graphics = canvas.getContext("webgl2", {antialias:true,alpha:true}) || canvas.getContext("webgl",{antialias:true,alpha:true}),
  renderer = graphics
    ? new T.WebGLRenderer({
        canvas,
        context: graphics,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      })
    : new PaperCanvasRenderer(canvas);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.outputColorSpace = T.SRGBColorSpace;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(),
  book = new T.Group();
scene.add(book);
let seed = 27;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
const ink = "#47394a",
  pink = "#bd716c",
  terr = "#a85043",
  sage = "#80916a",
  pine = "#42675c",
  cream = "#eddab3",
  gold = "#e9b03f",
  plum = "#69465c",
  wood = "#93694c";
let mats = new Map();
function mat(c) {
  if (!mats.has(c))
    mats.set(
      c,
      new T.MeshStandardMaterial({
        color: c,
        roughness: 1,
        flatShading: true,
        side: T.DoubleSide,
      }),
    );
  return mats.get(c);
}
function grp(p, x = 0, y = 0, z = 0) {
  let g = new T.Group();
  g.position.set(x, y, z);
  p.add(g);
  return g;
}
function mesh(p, g, c, x, y, z) {
  let o = new T.Mesh(g, typeof c === "string" ? mat(c) : c);
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
}
const cube = new T.BoxGeometry(1, 1, 1);
function box(p, x, y, z, w, h, d, c) {
  let m = mesh(p, cube, c, x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function cone(p, x, y, z, r, h, c, n = 6, top = 0) {
  return mesh(p, new T.CylinderGeometry(top, r, h, n), c, x, y, z);
}
function form(p, x, y, z, pts, c, d = 0.045) {
  let shape = new T.Shape();
  pts.forEach(([a, b], i) => (i ? shape.lineTo(a, b) : shape.moveTo(a, b)));
  shape.closePath();
  return mesh(
    p,
    new T.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }),
    c,
    x,
    y,
    z,
  );
}
function stone(p, x, y, z, r, c) {
  let m = mesh(p, new T.IcosahedronGeometry(r), c, x, y, z);
  m.scale.set(1, 0.65, 0.65);
  return m;
}
function beam(p, x, y, z, X, Y, Z, w, c) {
  let a = new T.Vector3(x, y, z),
    b = new T.Vector3(X, Y, Z),
    o = box(p, (x + X) / 2, (y + Y) / 2, (z + Z) / 2, w, a.distanceTo(b), w, c);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
  return o;
}
// Merge static faces into a single vertex-coloured draw for each folding unit.
const paper = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 1,
  flatShading: true,
  side: T.DoubleSide,
});
function batch(g) {
  let pos = [],
    colors = [],
    nrm = [],
    rm = [];
  g.updateWorldMatrix(true, true);
  let inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (!o.isMesh || o.userData.dynamicWater || o.material.map || o.material === paper) return;
    let geom = o.geometry.index
      ? o.geometry.toNonIndexed()
      : o.geometry.clone();
    geom.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld));
    pos.push(...geom.attributes.position.array);
    nrm.push(...geom.attributes.normal.array);
    let c = o.material.color;
    for (let i = 0; i < geom.attributes.position.count; i++)
      colors.push(c.r, c.g, c.b);
    geom.dispose();
    rm.push(o);
  });
  if (!rm.length) return;
  rm.forEach((o) => o.removeFromParent());
  let b = new T.BufferGeometry();
  for (let [k, v] of [
    ["position", pos],
    ["normal", nrm],
    ["color", colors],
  ])
    b.setAttribute(k, new T.Float32BufferAttribute(v, 3));
  return mesh(g, b, paper, 0, 0, 0);
}
const table = box(scene, 0, -0.28, 0, 240, 0.25, 240, "#27483f");
table.castShadow = false;
const horizonHeight={value:innerHeight};
if(renderer.isWebGLRenderer){
 renderer.setClearColor(0,0);table.material.transparent=true;
 table.material.onBeforeCompile=shader=>{
  shader.uniforms.horizonHeight=horizonHeight;
  shader.fragmentShader="uniform float horizonHeight;\n"+shader.fragmentShader.replace("#include <opaque_fragment>","diffuseColor.a *= 1.-smoothstep(.44,.66,gl_FragCoord.y/horizonHeight);\n#include <opaque_fragment>");
 };
}
scene.background = new T.Color("#27483f");
scene.add(new T.HemisphereLight("#fff2d6", "#aa9b89", 2));
const lamp = new T.DirectionalLight("#ffe3aa", 2.45);
lamp.position.set(-7, 13, 7);
lamp.castShadow = true;
Object.assign(lamp.shadow.camera, {
  left: -12,
  right: 12,
  top: 11,
  bottom: -11,
  far: 42,
});
lamp.shadow.mapSize.set(2048, 2048);
lamp.shadow.normalBias = 0.018;
lamp.shadow.bias = -0.00025;
scene.add(lamp);
box(book, 0, 0.0, 0, 15.5, 0.23, 8.85, "#783d34");
box(book, 0, 0.13, 0, 15.26, 0.1, 8.64, "#b76a4e");
for (let s of [-1, 1])
  for (let j = 0; j < 8; j++)
    box(
      book,
      s * 3.77,
      0.19 + j * 0.041,
      0,
      7.46 + (j % 3) * 0.022,
      0.046,
      8.52 + (j % 2) * 0.025,
      ["#be9e72", "#e6d1aa", "#caae86", "#f1dcad"][j % 4],
    );
box(book, 0, 0.11, 0, 0.3, 0.25, 8.8, "#884735");
let ribbon = box(book, 0.35, 0.17, 4.57, 0.29, 0.035, 1.15, "#a7443b");
ribbon.rotation.z = 0.02;
ribbon.rotation.y = -0.08;
batch(book);
const Y = 0.54,
  W = 7.5,
  D = 8.5;
function printMap(j) {
  let cv = document.createElement("canvas");
  cv.width = 1536;
  cv.height = 864;
  let c = cv.getContext("2d");
  seed = 987 + j * 91;
  const paperColors = [
    "#d4c6c7",
    "#dfe3d2",
    "#d9d7a8",
    "#d7c9bf",
    "#c6a3ae",
    "#ddc69f",
    "#e2c8b5",
    "#eddcbf",
    "#d3c6a6",
  ];
  c.fillStyle = paperColors[j];
  c.fillRect(0, 0, 1536, 864);
  c.save();
  c.strokeStyle = [
    "#877c8d",
    "#8ba89a",
    "#97a276",
    "#ac989b",
    "#88667e",
    "#a4866e",
    "#af887d",
    "#b29b7a",
    "#7596a1",
  ][j];
  c.lineWidth = 2;
  c.globalAlpha = 0.65;
  if (j === 0) {
    for (let k = 0; k < 18; k++) {
      c.beginPath();
      c.moveTo(70, 76 + k * 40);
      c.lineTo(1460, 76 + k * 40);
      c.stroke();
    }
    for (let x of [160, 408, 864, 1150]) c.strokeRect(x, 46, 1, 700);
    c.font = "italic 21px Georgia";
    c.fillStyle = "#776574";
    ["Office", "Appointment", "Disposition"].forEach((s, k) =>
      c.fillText(s, 180 + k * 332, 117),
    );
  }
  if (j === 1) {
    for (let x = 40; x < 1536; x += 104)
      for (let y = 40; y < 864; y += 100) c.strokeRect(x, y, 98, 94);
    c.fillStyle = "#92b8a6";
    c.fillRect(70, 525, 1380, 24);
    c.fillRect(1180, 210, 25, 330);
  }
  if (j === 2) {
    c.strokeStyle="#84916d";c.globalAlpha=.34;
    for(let k=0;k<5;k++){c.lineWidth=1.5;c.beginPath();c.moveTo(-50,160+k*92);c.bezierCurveTo(280,115+k*85,300,365+k*38,590,355+k*68);c.stroke()}
    c.fillStyle="#bba682";c.beginPath();c.moveTo(120,864);c.bezierCurveTo(160,685,520,640,660,489);c.bezierCurveTo(730,403,1060,382,1320,382);c.bezierCurveTo(1040,407,799,432,703,519);c.bezierCurveTo(550,681,270,720,235,864);c.fill();
  }
  if (j === 3) {
    for (let x = 24; x < 1536; x += 145)
      for (let y = 40; y < 864; y += 112) {
        c.strokeRect(x, y, 115, 84);
        c.strokeRect(x + 12, y + 12, 91, 60);
      }
  }
  if (j === 4) {
    for (let k = 0; k < 10; k++) {
      c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-50, 900 - k * 78);
      c.bezierCurveTo(500, 760 - k * 92, 720, 230 + k * 24, 1570, 50 + k * 42);
      c.stroke();
    }
    for (let k = 0; k < 85; k++) {
      c.fillStyle = k % 2 ? "#f1cc99" : "#826c89";
      c.fillRect(rand() * 1536, rand() * 864, 5, 12);
    }
  }
  if (j === 5) {
    for (let k = 0; k < 12; k++) {
      let pad = 50 + k * 29;
      c.strokeRect(pad, pad * 0.55, 1536 - pad * 2, 864 - pad * 1.1);
    }
  }
  if (j === 6) {
    for (let k = 0; k < 13; k++) {
      c.strokeRect(0, k * 73, 1536, 72);
      for (let x = (k % 2) * 144; x < 1536; x += 288)
        c.strokeRect(x, k * 73, 287, 72);
    }
  }
  if (j === 7) {
    for (let k = 0; k < 22; k++) {
      c.beginPath();
      c.moveTo(64, 66 + k * 33);
      c.lineTo(720, 66 + k * 33);
      c.stroke();
    }
    c.setLineDash([10, 9]);
    c.beginPath();
    c.moveTo(820, 650);
    c.bezierCurveTo(970, 680, 1160, 430, 1450, 140);
    c.stroke();
    c.setLineDash([]);
    for (let k = 0; k < 6; k++) {
      c.beginPath();
      c.arc(1170, 360, 60 + k * 25, 0, Math.PI * 2);
      c.stroke();
    }
  }
  if (j === 8) {
    c.globalAlpha = 1;
    c.fillStyle = "#94b2b1";
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(1536, 0);
    c.lineTo(1536, 530);
    c.bezierCurveTo(1050, 410, 580, 700, 0, 355);
    c.fill();
    for (let k = 0; k < 14; k++) {
      c.beginPath();
      c.moveTo(0, k * 33);
      c.bezierCurveTo(580, k * 33 + 220, 950, k * 33 + 10, 1536, k * 33 + 40);
      c.stroke();
    }
  }
  c.restore();
  // Printed contact tones anchor the paper silhouettes to the page.
  const footprints=[[2.2,-.5,1.82,.7],[-.75,1.85,.58,.21],[-4.65,1.45,.79,.29],[4.85,1.35,.89,.33],[-2.9,-1.3,1.5,.54]];
  if(j===2)footprints.push([-5.1,-2.1,1.6,.45],[4.9,-2.5,1.3,.42]);
  for(const [x,z,rx,rz] of footprints){
    c.save();c.translate((x/15+.5)*1536,(z/8.5+.5)*864);
    c.scale(rx*102,rz*102);let shadow=c.createRadialGradient(.02,0,.02,.26,-.12,1);
    shadow.addColorStop(0,"rgba(70,48,49,.28)");shadow.addColorStop(.45,"rgba(90,62,54,.15)");shadow.addColorStop(1,"rgba(100,75,60,0)");
    c.fillStyle=shadow;c.fillRect(-1,-1.2,2.5,2.4);c.restore();
  }
  const wash=c.createLinearGradient(0,0,1536,864);wash.addColorStop(0,"#fff4d428");wash.addColorStop(.45,"#f2cc7300");wash.addColorStop(1,"#9e604a24");c.fillStyle=wash;c.fillRect(0,0,1536,864);
  const crease=c.createLinearGradient(714,0,815,0);crease.addColorStop(0,"#86725200");crease.addColorStop(.50,"#59402d32");crease.addColorStop(.54,"#fff1c942");crease.addColorStop(1,"#fff1c900");c.fillStyle=crease;c.fillRect(714,0,101,864);
  c.strokeStyle = "#967b57";
  [16, 24].forEach((m) => c.strokeRect(m, m, 1536 - m * 2, 864 - m * 2));
  c.fillStyle = "#715838";
  c.font = "italic 29px Georgia";
  c.fillText(chapters[j].region, 70, 773);
  c.font = "17px Georgia";
  c.fillText("PLATE ON  ·  0" + (j + 1), 70, 810);
  c.textAlign = "right";
  c.fillText(
    "THE ART OF DYING     /     ISSUE 0" + chapters[j].issue,
    1452,
    804,
  );
  for (let i = 0; i < 26000; i++) {
    c.fillStyle = i % 2 ? "#654a2b0c" : "#fff8dc20";
    c.fillRect(rand() * 1536, rand() * 864, 1 + rand() * 2, 1);
  }
  let t = new T.CanvasTexture(cv);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return t;
}
const printCache=new Map();
const prints=new Proxy([], {get(_,key){const n=Number(key);if(!printCache.has(n))printCache.set(n,printMap(n));return printCache.get(n);}});
function leafGeo(sign, n = renderer instanceof PaperCanvasRenderer ? 7 : 38) {
  let vs = [],
    uv = [],
    ix = [];
  for (let a = 0; a <= n; a++) {
    let u = a / n;
    for (let b = 0; b < 2; b++) {
      vs.push(sign * u * W, 0.045 * Math.sin(Math.PI * u), D * (b - 0.5));
      uv.push(0.5 + sign * u * 0.5, 1 - b);
    }
  }
  for (let a = 0; a < n; a++) {
    let k = 2 * a;
    ix.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
  }
  if (sign < 0) ix.reverse();
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vs, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  return g;
}
function printMat(t) {
  return new T.MeshStandardMaterial({
    map: t,
    roughness: 1,
    side: T.DoubleSide,
  });
}
let left = mesh(book, leafGeo(-1), printMat(prints[0]), 0, Y, 0),
  right = mesh(book, leafGeo(1), printMat(prints[0]), 0, Y, 0);
let curl = mesh(book, leafGeo(1, 68), printMat(prints[0]), 0, Y + 0.012, 0),
  back = mesh(
    book,
    curl.geometry.clone(),
    printMat(prints[1]),
    0,
    Y + 0.012,
    0,
  );
curl.material.side = T.FrontSide;
back.material.side = T.BackSide;
let buv = back.geometry.attributes.uv;
for (let k = 0; k < buv.count; k++) buv.setX(k, 1 - buv.getX(k));
curl.visible = back.visible = false;
function arch(p, x, y, z, w, h, c) {
  let r = w / 2,
    base = h - r,
    pts = [
      [-r, 0],
      [r, 0],
      [r, base],
    ];
  for (let k = 1; k <= 12; k++)
    pts.push([
      r * Math.cos((k * Math.PI) / 12),
      base + r * Math.sin((k * Math.PI) / 12),
    ]);
  return form(p, x, y, z, pts, c, 0.03);
}
function house(p, x, z, w, h, c) {
  box(p, x, h / 2, z, w, h, 0.76, c);
  let pts = [
    [-w * 0.58, 0],
    [0, w * 0.42],
    [w * 0.58, 0],
  ];
  form(p, x, h, z - 0.43, pts, terr, 0.9);
  for (let a of [-0.25, 0.25]) {
    arch(p, x + w * a, h * 0.28, z + 0.39, w * 0.22, h * 0.44, cream);
    arch(p, x + w * a, h * 0.3, z + 0.43, w * 0.15, h * 0.36, ink);
  }
  box(p, x, h * 0.9, z + 0.4, w * 1.04, 0.07, 0.08, cream);
}
function tree(p, x, z, h, palm) {
  let q = grp(p, x, 0, z);
  beam(q, 0, 0, 0, 0.1, h * 0.78, 0, h * 0.065, wood);
  if (palm) {
    for (let k = 0; k < 7; k++) {
      let b = grp(q, 0.1, h * 0.77, 0);
      b.rotation.y = k * 0.9;
      form(
        b,
        0,
        0,
        0,
        [
          [0, 0],
          [0.27 * h, 0.14 * h],
          [0.5 * h, -0.04 * h],
          [0.57 * h, -0.26 * h],
          [0.35 * h, -0.08 * h],
          [0.19 * h, -0.05 * h],
        ],
        k % 2 ? sage : pine,
      );
      beam(b, 0, 0, 0.05, 0.4 * h, 0.015 * h, 0.05, 0.019, cream);
    }
  } else {
    for (let k = 0; k < 4; k++) {
      let a = k * 2.4;
      let m = stone(
        q,
        Math.sin(a) * h * 0.16,
        h * (0.64 + k * 0.075),
        Math.cos(a) * h * 0.12,
        h * 0.33,
        [sage, pine, "#a5ad76", "#718b64"][k],
      );
      m.scale.y = 0.92;
    }
  }
}
function flower(p, x, z) {
  for (let k = 0; k < 4; k++) {
    let u = x + (k - 1.5) * 0.12,
      h = 0.16 + (k % 3) * 0.1;
    beam(p, u, 0, z, u + 0.045, h, z, 0.024, pine);
    let o = stone(p, u + 0.045, h, z, 0.1, k % 2 ? "#e6a487" : gold);
    o.scale.z = 0.4;
  }
}
let imageTex = new T.TextureLoader().load(ATLAS.src);
imageTex.colorSpace = T.SRGBColorSpace;
function puppet(p, row, x, z) {
  let anchor = grp(p, x, 0, z),
    g = grp(anchor);
  function part(id, parent, w, x, y, d) {
    let rec = ATLAS.rows[row][id],
      r = rec.rect,
      [px, py] = rec.pivot,
      h = (w * r[3]) / r[2],
      b = grp(parent, x, y, d);
    let geo = new T.PlaneGeometry(w, h);
    geo.translate(w * (0.5 - px), h * (py - 0.5), 0);
    let uv = geo.attributes.uv;
    for (let i = 0; i < 4; i++)
      uv.setXY(
        i,
        (r[0] + uv.getX(i) * r[2]) / ATLAS.size[0],
        1 - (r[1] + (1 - uv.getY(i)) * r[3]) / ATLAS.size[1],
      );
    const piece = mesh(
      b,
      geo,
      new T.MeshStandardMaterial({
        map: imageTex,
        alphaTest: 0.42,
        roughness: 1,
        side: T.DoubleSide,
      }),
      0,
      0,
      0,
    );
    piece.userData.cardOrder = [3, 4, 2, 1, 1, 5, 6][id];
    return b;
  }
  let feet = [
      part(3, g, 0.47, -0.19, 0.56, 0.01),
      part(4, g, 0.47, 0.19, 0.56, 0.025),
    ],
    body = part(2, g, 0.91, 0, 1.21, 0.045),
    head = part(0, g, 0.88, 0, 1.15, 0.085);
  part(1, head, 0.36, 0, 0.34, 0.025);
  let arm = part(5, g, 0.47, 0.2, 1.03, 0.1);
  part(6, arm, 0.27, 0.29, -0.12, 0.04);
  return { g, head, arm, feet };
}
function tower(p, x, z, h, r, c) {
  cone(p, x, h * 0.5, z, r, h, c, 8, r * 0.93);
  for (let k = 1; k < 4; k++)
    cone(p, x, (h * k) / 4, z, r * 1.05, 0.09, cream, 8, r * 1.05);
  cone(p, x, h + 0.34, z, r * 1.25, 0.75, terr, 8);
  cone(p, x, h + 0.84, z, 0.045, 0.27, gold);
  arch(p, x, h * 0.58, z + r * 0.94, r * 0.73, h * 0.27, ink);
}
function detailFacade(g, w, h, c) {
  box(g, 0, h * 0.5, 0, w, h, 1.19, c);
  for (let y of [0.12, h * 0.51, h - 0.08])
    box(g, 0, y, 0.61, w + 0.12, 0.1, 0.14, cream);
  for (let x of [-0.36, -0.18, 0, 0.18, 0.36]) {
    arch(g, w * x, h * 0.64, 0.61, w * 0.14, h * 0.27, cream);
    arch(g, w * x, h * 0.66, 0.66, w * 0.1, h * 0.21, ink);
    box(g, w * x, h * 0.75, 0.72, 0.028, h * 0.17, 0.03, gold);
  }
}
function sign(p, x, y, z, w, h, words, bg, fg) {
  const cv = document.createElement("canvas");
  cv.width = 768;
  cv.height = Math.max(70, Math.round((768 * h) / w));
  const ctx = cv.getContext("2d");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.strokeStyle = fg;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, cv.width - 16, cv.height - 16);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font =
    "bold " +
    Math.min(cv.height * 0.57, cv.width / (words.length * 0.68)) +
    "px Georgia";
  ctx.fillText(words, 384, cv.height * 0.53);
  const tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  let o = mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
    x,
    y,
    z,
  );
  return o;
}
function sceneSet(j, unit) {
  let parts = [],
    markerHeight = 2;
  function staticSet(x, z, draw) {
    let g = unit(x, z);
    draw(g);
    batch(g);
    return g;
  }
  function sheets(g, x, y, z, n) {
    for (let k = 0; k < n; k++) {
      let s = box(
        g,
        x + 0.035 * Math.sin(k * 3),
        y + k * 0.052,
        z,
        0.72,
        0.048,
        0.56,
        k % 4 === 0 ? plum : cream,
      );
      s.rotation.y = Math.sin(k) * 0.08;
    }
  }
  function window(g, x, y, z, w, h) {
    box(g, x, y, z, w, h, 0.08, cream);
    box(g, x, y, z + 0.055, w * 0.83, h * 0.84, 0.04, ink);
    box(g, x, y, z + 0.09, 0.04, h * 0.85, 0.03, gold);
  }
  function steps(g, w, count) {
    for (let k = 0; k < count; k++)
      box(
        g,
        0,
        0.06 + k * 0.11,
        1.45 - k * 0.24,
        w - k * 0.08,
        0.13 + k * 0.12,
        0.45,
        "#b1a38f",
      );
  }
  function candles(g, x, z) {
    for (let i = 0; i < 4; i++) {
      cone(g, x + i * 0.21, 0.21, z, 0.065, 0.42, cream, 7, 0.066);
      stone(g, x + i * 0.21, 0.46, z, 0.073, gold);
    }
  }
  const focal = unit(
    [2.3, 2.6, 1.75, 2.25, 1.9, 2.2, 2.0, 2.1, 1.5][j],
    [-0.4, -0.85, -0.65, -1, 0.1, -0.9, -0.9, -0.35, 0.1][j],
  );
  if (j === 0) {
    for (let k = 0; k < 3; k++)
      staticSet(-5.3 + k * 0.93, 1.4, (g) => {
        sheets(g, 0, 0.025, 0, 4 + k);
      });
    const g = focal;
    box(g, 0, 1.37, 0, 4.4, 0.26, 1.6, wood);
    for (let x of [-1.62, 1.62]) box(g, x, 0.63, 0, 0.58, 1.3, 1.19, "#805949");
    sheets(g, -1.34, 1.54, 0, 6);
    cone(g, 1.5, 1.72, 0, 0.19, 0.42, ink, 8, 0.13);
    beam(g, 1.5, 1.8, 0, 1.91, 2.6, 0, 0.05, gold);
    let stamp = grp(g, 0.35, 1.5, 0);
    box(stamp, 0, 0.22, 0, 1.06, 0.22, 0.55, terr);
    cone(stamp, 0, 0.54, 0, 0.19, 0.53, wood, 8, 0.12);
    stone(stamp, 0, 0.84, 0, 0.27, wood);
    parts.push(stamp);
    sign(g, 0, 1.04, 0.66, 2.05, 0.4, "DEPARTMENT OF DEATH", plum, cream);
    markerHeight = 2.25;
  } else if (j === 1) {
    const g = focal;
    detailFacade(g, 3.75, 2.7, "#9fae9e");
    box(g, 0, 2.87, 0, 4.1, 0.22, 1.55, cream);
    arch(g, 0, 0.02, 0.69, 1.52, 1.65, ink);
    for (let side of [-1, 1]) {
      let h = grp(g, side * 0.68, 0.04, 0.8);
      box(h, -side * 0.33, 0.71, 0, 0.64, 1.4, 0.09, sage);
      window(h, -side * 0.33, 1.03, 0.06, 0.42, 0.48);
      parts.push(h);
    }
    sign(g, 0, 2.35, 0.76, 2.72, 0.4, "MATERNITY", pine, cream);
    box(g, 0, 3.25, 0, 0.22, 0.68, 0.09, terr);
    box(g, 0, 3.25, 0, 0.66, 0.22, 0.12, terr);
    staticSet(-2.7, -0.6, (q) => {
      for (let i = 0; i < 3; i++) {
        box(
          q,
          -0.8 + i * 0.8,
          1.28,
          0,
          0.78,
          2.42,
          0.12,
          i % 2 ? "#a7c8bd" : "#c5d7c8",
        );
        beam(q, -1.2 + i * 0.8, 0, 0, -1.2 + i * 0.8, 2.58, 0, 0.06, wood);
      }
      box(q, 0, 0.58, 1, 1.77, 0.16, 0.8, cream);
      for (let x of [-0.75, 0.75]) box(q, x, 0.3, 1, 0.09, 0.56, 0.55, wood);
    });
    markerHeight = 2;
  } else if (j === 2) {
    const g = focal;
    cone(g, 0, 1.3, 0, 0.34, 2.6, wood, 8, 0.19);
    for (let k = 0; k < 12; k++) {
      let a = k * 2.4,
        x = Math.cos(a) * (1.1 + (k % 3) * 0.25),
        z = Math.sin(a) * 0.65,
        y = 2.3 + (k % 4) * 0.34;
      beam(g, 0, 1.32, 0, x, y, z, 0.15, wood);
      // Long mango leaves hang from the tip of each branch in loose fans.
      for(let leaf=0;leaf<11;leaf++){
        const angle=-2.75+leaf*.49+k*.15,reach=.57+.22*Math.sin(leaf*2+k);
        const tipX=x+Math.sin(angle)*reach,tipY=y+Math.cos(angle)*reach*.52-.26;
        const midX=(x+tipX)/2,midY=(y+tipY)/2+.10;
        const lz=z+.045*leaf;
        form(g,0,0,lz,[[x,y+.11],[midX-.12,midY+.10],[tipX,tipY],[midX+.13,midY-.095]],["#507c61","#698e67","#869f6f","#a5ad77"][(leaf+k)%4],.026);
        if(leaf%2===0)beam(g,x,y+.1,lz+.031,tipX,tipY,lz+.031,.011,"#b9b57b");
      }
      let fruit = stone(g, x, y - 0.36, z + 0.44, 0.18, k%2?gold:"#cf8850");fruit.scale.set(.86,1.25,.7);
      parts.push(fruit);
    }
    for (let k = 0; k < 5; k++)
      staticSet(-6 + k * 0.84, -2 + Math.sin(k) * 0.37, (q) =>
        tree(q, 0, 0, 1.1 + (k % 3) * 0.36, false),
      );
    staticSet(-3.1, 0.9, (q) => {
      for (let x of [-0.52, 0.52])
        beam(q, x, 0, 0, x + 0.6, 2.55, 0, 0.085, wood);
      for (let k = 0; k < 7; k++)
        beam(
          q,
          -0.52 + k * 0.08,
          k * 0.35,
          0,
          0.52 + k * 0.08,
          k * 0.35,
          0,
          0.06,
          wood,
        );
    });
    for (let k = 0; k < 5; k++)
      staticSet(-5 + k * 0.98, 2.35, (q) => flower(q, 0, 0));
    markerHeight = 2.85;
  } else if (j === 3) {
    function flats(g, w, h, c) {
      box(g, 0, h / 2, 0, w, h, 1.2, c);
      for (let k = 0; k < Math.floor(h / 0.61); k++) {
        let y = 0.38 + k * 0.61;
        for (let a of [-0.28, 0.28]) window(g, w * a, y, 0.62, w * 0.31, 0.35);
        box(g, 0, y - 0.25, 0.69, w * 1.06, 0.09, 0.3, cream);
      }
      box(g, 0, h + 0.07, 0, w * 1.08, 0.14, 1.34, ink);
    }
    flats(focal, 2.6, 4.0, "#ab9394");
    sign(focal, 0, 0.36, 0.85, 2.32, 0.36, "STAR GARDEN HEIGHTS", plum, cream);
    for (let k = 0; k < 5; k++)
      staticSet(-5 + k * 1.49, -2.1 - (k % 2) * 0.6, (q) =>
        flats(
          q,
          0.92 + (k % 2) * 0.21,
          1.02 + (k % 3) * 0.53,
          ["#b7a6a4", "#a3a4aa"][k % 2],
        ),
      );
    staticSet(-3.0, 1.64, (q) => {
      for (let k = 0; k < 3; k++)
        box(
          q,
          k * 0.62,
          0.27 + (k % 2) * 0.16,
          0,
          0.58,
          0.52 + (k % 2) * 0.3,
          0.6,
          wood,
        );
    });
    markerHeight = 3.3;
  } else if (j === 4) {
    for (let k = 0; k < 3; k++)
      staticSet(-5.4 + k * 1.45, -1.9, (q) => {
        let h = 1.55 + k * 0.44;
        box(q, 0, h / 2, 0, 1.3, h, 0.18, ["#775e7a", "#a06b73", "#85637d"][k]);
        for (let r = 0; r < 3; r++)
          window(q, 0, 0.35 + r * 0.43, 0.12, 0.59, 0.31);
      });
    staticSet(-3.35, 0.32, (q) => {
      cone(q, 0, 0.86, 0, 1.03, 0.13, plum, 12, 1.03);
      cone(q, 0, 0.39, 0, 0.13, 0.8, wood);
      for (let k = 0; k < 4; k++)
        cone(q, -0.61 + k * 0.32, 1.02, 0.09, 0.09, 0.26, "#b2b8a8", 6, 0.115);
    });
    const g = focal;
    cone(g, 0, 0.26, 0, 1.58, 0.4, "#9b888e", 10, 1.74);
    let cig = grp(g);
    beam(cig, -1.28, 0.63, 0, 0.77, 1.4, 0, 0.31, cream);
    beam(cig, -1.48, 0.56, 0, -0.9, 0.77, 0, 0.32, wood);
    beam(cig, 0.67, 1.37, 0, 0.87, 1.45, 0, 0.33, terr);
    for (let k = 0; k < 6; k++) {
      let y = 1.43 + k * 0.32,
        x = 0.84 + Math.sin(k) * 0.25;
      let w = form(
        g,
        x,
        y,
        0,
        [
          [0, 0],
          [-0.18, 0.19],
          [0.05, 0.45],
          [0.25, 0.57],
          [0.09, 0.29],
        ],
        k % 2 ? "#d3b7c2" : "#b5a8bc",
      );
      parts.push(w);
    }
    markerHeight = 1.78;
  } else if (j === 5) {
    const g = focal;
    steps(g, 4.3, 4);
    box(g, 0, 1.23, -0.2, 3.48, 1.88, 1.5, "#b96950");
    arch(g, 0, 0.55, 0.57, 1.19, 1.6, ink);
    for (let x of [-1.68, -0.76, 0.76, 1.68])
      cone(g, x, 1.33, 0.73, 0.11, 2.19, terr, 8, 0.13);
    for (let k = 0; k < 2; k++) {
      let w = 2.52 - k * 0.48,
        y = 2.27 + k * 0.64;
      form(
        g,
        0,
        y,
        -1,
        [
          [-w, 0.32],
          [-w + 0.2, 0.02],
          [-0.88, 0.32],
          [0, 0.7],
          [0.88, 0.32],
          [w - 0.2, 0.02],
          [w, 0.32],
          [w * 0.83, -0.16],
          [-w * 0.83, -0.16],
        ],
        k ? pine : "#496a60",
        2.18 - 0.29 * k,
      );
      beam(
        g,
        -w * 0.83,
        y - 0.1,
        1.09 - k * 0.29,
        w * 0.83,
        y - 0.1,
        1.09 - k * 0.29,
        0.06,
        gold,
      );
    }
    for (let x of [-1.24, 1.24]) {
      let q = grp(g, x, 2.18, 1.04);
      beam(q, 0, 0, 0, 0, -0.28, 0, 0.03, wood);
      let lan = stone(q, 0, -0.49, 0, 0.28, "#c86848");
      lan.scale.y = 1.13;
      parts.push(q);
    }
    for (let k = 0; k < 5; k++)
      staticSet(-6 + k * 1.03, -1.8, (q) => {
        box(q, 0, 0.52, 0, 1.0, 1.05, 0.42, "#c4a58c");
        box(q, 0, 1.1, 0, 1.05, 0.1, 0.54, pine);
      });
    staticSet(-3, 0.44, (q) => {
      cone(q, 0, 0.48, 0, 0.51, 0.93, "#a99782", 8, 0.38);
      candles(q, -0.45, 0.39);
    });
    markerHeight = 2.8;
  } else if (j === 6) {
    const g = focal;
    box(g, -1.43, 1.52, 0, 1.38, 3.04, 0.18, "#c59d87");
    box(g, 1.39, 1.52, 0, 1.35, 3.04, 0.18, "#d4b39b");
    box(g, 0, 2.89, 0, 1.58, 0.29, 0.18, "#ceaa95");
    for (let a of [-0.76, 0.76]) box(g, a, 1.37, 0.12, 0.14, 2.74, 0.26, wood);
    box(g, 0, 2.73, 0.13, 1.67, 0.13, 0.25, wood);
    let h = grp(g, -0.67, 0, 0.16);
    box(h, 0.64, 1.32, 0, 1.28, 2.62, 0.1, "#64807b");
    for (let y of [0.72, 1.94])
      box(h, 0.63, y, 0.1, 0.96, 0.9, 0.08, "#77968b");
    stone(h, 1.12, 1.29, 0.16, 0.083, gold);
    parts.push(h);
    staticSet(-2.95, -0.2, (q) => {
      box(q, 0, 0.57, 0, 2.34, 0.56, 0.96, "#926471");
      box(q, 0, 1.02, -0.42, 2.34, 0.79, 0.24, "#a7797d");
      for (let x of [-1, 1]) box(q, x, 0.27, 0, 0.12, 0.47, 0.65, wood);
    });
    staticSet(-5, 0.5, (q) => {
      cone(q, 0, 0.98, 0, 0.055, 1.93, wood);
      cone(q, 0, 2.04, 0, 0.46, 0.58, gold, 7, 0.25);
    });
    markerHeight = 2.24;
  } else if (j === 7) {
    const g = focal;
    let panels = [];
    for (let a of [-1, 1]) {
      let q = grp(g, 0, 0.42, 0);
      q.rotation.z = a * 0.12;
      form(
        q,
        0,
        0,
        0,
        [
          [0, 0],
          [a * 2.2, 0.35],
          [a * 2.2, 3.1],
          [a * 0.25, 2.95],
          [0, 2.73],
        ],
        plum,
        0.12,
      );
      form(
        q,
        0,
        0.12,
        0.14,
        [
          [0, 0],
          [a * 2.05, 0.28],
          [a * 2.05, 2.87],
          [a * 0.15, 2.72],
          [0, 2.58],
        ],
        cream,
      );
      for (let k = 0; k < 8; k++) {
        let len = 0.86 + (k % 3) * 0.29;
        box(
          q,
          a * (0.26 + len / 2),
          2.3 - k * 0.22,
          0.21,
          len,
          0.026,
          0.03,
          "#a48d83",
        );
      }
      panels.push(q);
    }
    parts = panels;
    staticSet(-3.1, -0.55, (q) => {
      box(q, 0, 0.65, 0, 2.1, 1.22, 0.64, "#a5644e");
      for (let x of [-0.65, 0.65])
        box(q, x, 0.66, 0.34, 0.13, 1.22, 0.09, wood);
      beam(q, -0.31, 1.33, 0, -0.31, 1.61, 0, 0.09, wood);
      beam(q, 0.31, 1.33, 0, 0.31, 1.61, 0, 0.09, wood);
      beam(q, -0.31, 1.61, 0, 0.31, 1.61, 0, 0.09, wood);
      sign(q, 0, 0.75, 0.37, 0.8, 0.34, "GOA", cream, wood);
    });
    markerHeight = 2.56;
  } else {
    const g = focal;
    for (let k = 0; k < 5; k++) {
      let q = grp(g, -2.8 + k * 0.78, 0, -0.35 + (k % 2) * 0.35);
      form(
        q,
        0,
        0,
        0,
        [
          [-0.56, 0.03],
          [-0.09, 0.35],
          [0.31, 0.95],
          [0.27, 0.59],
          [0.55, 0.28],
          [0.96, 0.2],
          [0.93, 0],
        ],
        ["#718f98", "#85a8a8", "#547c85"][k % 3],
        0.15,
      );
      parts.push(q);
    }
    for (let k = 0; k < 7; k++)
      stone(
        g,
        k * 0.59 - 1.9,
        0.14,
        1.0 + Math.sin(k) * 0.3,
        0.42 + (k % 2) * 0.21,
        "#968d83",
      );
    staticSet(-4.3, -1.72, (q) => {
      tree(q, 0, 0, 2.63, true);
      tree(q, 1.05, -0.32, 1.91, true);
    });
    staticSet(4.78, -2.4, (q) => {
      let sun = cone(q, 0, 1.3, 0, 0.81, 0.06, "#dc9b72", 32, 0.81);
      sun.rotation.x = Math.PI / 2;
      beam(q, 0, 0, 0, 0, 0.6, 0, 0.04, wood);
    });
    markerHeight = 1.02;
  }
  return { focal, parts, markerHeight };
}
function createSpread(j){const c=chapters[j];
  const ground = grp(book, 0, Y + 0.05, 0),
    units = [],
    puppets = [];
  function unit(x, z) {
    let pivot = grp(ground, x, 0, z);
    pivot.userData.baseX = x;
    units.push(pivot);
    return pivot;
  }
  const atmosphere=paperTheatre(j,unit);
  const model=miniature(j,unit);
  const set = sceneSet(j, unit);
  // Merge stationary portions without absorbing hinges or interactive parts.
  const fixed=grp(set.focal);
  for(const child of [...set.focal.children]){
    if(child===fixed||set.parts.some(part=>{for(let n=part;n;n=n.parent)if(n===child)return true;return false}))continue;
    fixed.add(child);
  }
  batch(fixed);
  const dressing=dressSpread(j,unit);
  const entries=[{g:set.focal,y:set.markerHeight},...dressing.objects,...dressing.drawers.map(g=>({g,y:0}))];
  entries.forEach(({g},k)=>g.userData.readingIndex=k);
  const characters = [[0], [0], [1], [1], [0], [0], [0, 2], [0], [0, 2]][j];
  characters.forEach((row, k) => {
    const q = unit((k ? 1.45 : -1.02) + (j % 3) * 0.2, 1.68 + (k ? 0.45 : 0));
    puppets.push(puppet(q, row, 0, 0));
  });
  ground.visible = j === 0;
  return {
    ground,model,makeEnvironment:()=>buildEnvironment(j,unit),environment:null,
    units,
    puppets,
    atmosphere,hits:entries.map(e=>e.g),entries,drawers:dressing.drawers,drawerIndex:-1,
    ...set,
    amount: 0,
    spin: 0,
    phase: 10,target:0,
  };
}
const loadedSpreads=new Map();
const spreads=new Proxy([], {get(_,key){
 const j=Number(key);if(!Number.isInteger(j)||!chapters[j])return;
 if(!loadedSpreads.has(j))loadedSpreads.set(j,createSpread(j));return loadedSpreads.get(j);
}});
function releaseSpread(s){
 s.environment?.dispose(s.units);
 s.ground.traverse(o=>{
  if(!o.isMesh)return;
  if(o.geometry!==cube)o.geometry.dispose();
  const m=o.material;
  if(m!==paper && m!==printedSurface && !Array.from(mats.values()).includes(m)){
   if(m.map && m.map!==imageTex)m.map.dispose();m.dispose();
  }
 });s.ground.removeFromParent();
}
let exploring=false, elevation=.47, pitch=.47, magnification=1, zoomNow=1;
let view = 0,
  rot = 0,
  worldTime = 0,
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function resize() {
  let w = innerWidth,
    h = innerHeight,
    aspect = w / h,
    span = Math.max(17.6, 9.1 * aspect),
    v = span / aspect;
  cam.aspect = aspect;
  cam.fov = (2 * Math.atan(v / (2 * Math.hypot(14, 24))) * 180) / Math.PI;
  cam.near = 0.1;
  cam.far = 180;
  let aim = aspect < 0.9 ? 1.3 : 1.75;
  cam.position.set(0.1, aim + 14, 24);
  cam.lookAt(0, aim, 0);
  cam.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}
resize();
addEventListener("resize", resize);
function drawWorld(pos, dt) {
  worldTime += dt;
  let lo = Math.floor(pos),
    hi = Math.ceil(pos),
    t = pos - lo;
  left.material.map = prints[lo];
  right.material.map = prints[hi];
  curl.visible = back.visible = lo !== hi;
  if (curl.visible) {
    curl.material.map = prints[lo];
    back.material.map = prints[hi];
    let a = curl.geometry.attributes.position,
      b = back.geometry.attributes.position,
      L = W / 68;
    let x = 0,
      y = 0;
    for (let k = 0; k <= 68; k++) {
      let u = k / 68;
      if (k) {
        let fold=1/(1+Math.exp(-8*(u-(1-t))));
        let angle=Math.PI*t+Math.sin(Math.PI*t)*1.32*(fold-.40);
        x += L * Math.cos(angle);
        y += L * Math.sin(angle);
      }
      for (let v = 0; v < 2; v++) {
        let yy=y+.05*Math.sin(u*Math.PI)+.27*(v-.5)*Math.sin(Math.PI*t)*u*u;
        a.setXYZ(k * 2 + v, x, yy, D * (v - 0.5));
        b.setXYZ(k * 2 + v, x, yy, D * (v - 0.5));
      }
    }
    for (let g of [curl.geometry, back.geometry]) {
      g.attributes.position.needsUpdate = true;
      g.computeVertexNormals();
      g.computeBoundingSphere();
    }
  }
  for(const [i,s] of loadedSpreads){if(i<lo-1||i>hi+1){releaseSpread(s);loadedSpreads.delete(i);}else{s.ground.visible=false;}}
  for(const [i,texture] of printCache){if(i<lo-1||i>hi+1){texture.dispose();printCache.delete(i);}}
  (lo===hi?[lo]:[lo,hi]).forEach(i=>{const s=spreads[i];
    s.ground.visible = i === lo || i === hi;
    if (!s.ground.visible){
      if(s.environment && (i<lo-1||i>hi+1)){s.environment.dispose(s.units);s.environment=null;}
      return;
    }
    s.environment??=s.makeEnvironment();
    s.environment.update(dt,reduced?0:worldTime);
    s.atmosphere(reduced?2.4:worldTime);
    s.model.update(dt,reduced?0:worldTime);
    let level = lo === hi ? 1 : i === lo ? 1 - t : t;
    for (let q of s.units) {
      let d = Math.min(.17,Math.max(0,(1.6-q.position.z)*.034));
      let v = T.MathUtils.clamp((level - 0.24 - d) / (0.76 - d), 0, 1);
      let ease = v === 0 ? 0 : 1 + 2.15 * (v - 1) ** 3 + 1.15 * (v - 1) ** 2;
      let bx = q.userData.baseX;
      let lifts = (i === lo && bx > 0) || (i === hi && bx < 0);
      let tilt =
        lo === hi || !lifts ? 0 : (i === lo ? 1 : -1) * Math.PI * (1 - level);
      q.position.x = bx * Math.cos(tilt);
      q.position.y = bx * Math.sin(tilt);
      q.rotation.z = tilt;
      q.rotation.x = (1 - ease) * -1.53;
      q.scale.y = 0.065 + 0.935 * ease;
      q.visible = (v > 0 || lo === hi) && (!backgroundView.inside || s.environment.roots.includes(q));
    }
    for (let [k, p] of s.puppets.entries()) {
      let a = reduced ? 0 : worldTime * 2 + k * 2;
      p.g.position.x=0;p.g.rotation.y=0;
      p.g.position.y = reduced ? 0 : 0.023 * (1 + Math.sin(a));
      p.head.rotation.z = 0.043 * Math.sin(a * 0.6);
      p.arm.rotation.z = 0.074 * Math.sin(a * 0.8);
      p.feet.forEach((f, j) => (f.rotation.z = 0.034 * Math.sin(a + j * 3.14)));
      actExchange(i,k,p);
    }
    s.amount += (s.target - s.amount || 0) * Math.min(1, dt * 4.5);
    s.phase += dt;
    s.spin *= Math.exp(-dt * 1.8);
    const pulse =
      s.phase < 2 ? Math.sin(s.phase * 5) * Math.exp(-s.phase * 2) : 0;
    s.drawers.forEach((g,k)=>{const end=k===s.drawerIndex?1.45:.31;g.position.z+=(end-g.position.z)*(reduced?1:1-Math.exp(-dt*9))});
    s.parts.forEach((item, k) => {
      if (i === 0) item.position.y = 1.5 + Math.abs(pulse) * 0.32;
      if (i === 1) item.rotation.y = (k ? 1 : -1) * s.amount * 1.2;
      if (i === 2 || i === 5) item.rotation.z = pulse * 0.23+(reduced?0:.055*Math.sin(worldTime*1.15+k*.67));
      if (i === 4)
        item.rotation.z = 0.07 * Math.sin(worldTime * 0.8 + k) + pulse * 0.1;
      if (i === 6) item.rotation.y = -0.31 - s.amount * 0.74;
      if (i === 7) item.rotation.y = (k ? 1 : -1) * pulse * 0.19;
      if(i===8){item.position.y=.13*Math.sin((reduced?0:worldTime)*1.25+k*.9)+pulse*.2;item.rotation.z=.035*Math.sin((reduced?0:worldTime)*1.25+k*.9)}
    });
  });
  let night = T.MathUtils.clamp(pos - 7, 0, 1);
  table.material.color.set("#27483f").lerp(new T.Color("#1d3437"), night);
  rot += (view - rot) * Math.min(1, dt * 7);
  book.rotation.y = rot;
  const ease=1-Math.exp(-dt*8);
  pitch+=(elevation-pitch)*ease;zoomNow+=(magnification-zoomNow)*ease;
  const aim=innerWidth/innerHeight<.9?1.3:1.75,dist=Math.hypot(14,24)/zoomNow;
  updateBackgroundView(dt);
  const shift=backgroundView.aim;
  const immersive=backgroundView.inside&&!motion&&lo===hi, w=backgroundView.blend+=(Number(immersive)-backgroundView.blend)*ease;
  const radius=dist*(1-(innerWidth/innerHeight<.85?.54:.36)*w),angle=pitch*(1-.52*w),az=rot*w;
  const center=new T.Vector3(0,0,-3.34).applyAxisAngle(new T.Vector3(0,1,0),rot);
  const tx=shift.x+center.x*w,ty=aim+shift.y-.01*w,tz=shift.z+center.z*w;
  const groundColor=table.material.color.clone();
  if(w>.002){groundColor.lerp(new T.Color(environmentPalettes[lo][1]),w);table.material.color.copy(groundColor);}
  if(lo===8 && sSun()){groundColor.lerp(new T.Color("#634b69"),.38*sSun().value);table.material.color.copy(groundColor);}
  function sSun(){return loadedSpreads.get(8)?.environment?.targets.find(k=>k.label==="Setting sun");}
  scene.background=null;
  horizonHeight.value=canvas.height;
  if(immersive){for(const o of book.children)if(o.isMesh)o.visible=false;}
  else{left.visible=right.visible=true;for(const o of book.children)if(o.isMesh && o!==curl && o!==back)o.visible=true;}
  cam.position.set(.1+backgroundView.x+tx,ty+radius*Math.sin(angle)+backgroundView.y,radius*Math.cos(angle)+tz);
  cam.lookAt(tx,ty,tz);cam.updateMatrixWorld();
  renderer.render(scene, cam);
}
const ray = new T.Raycaster();
function pick(x, y, i) {
  ray.setFromCamera(
    { x: (2 * x) / innerWidth - 1, y: 1 - (2 * y) / innerHeight },
    cam,
  );
  const s=spreads[i],hits=ray.intersectObjects(s.ground.children,true);
  const hit=hits.find(h=>{for(let o=h.object;o&&o!==s.ground;o=o.parent){if(!o.visible||o.userData.groundTile)return false;}return h.object.isMesh;});
  let match=hit?.object;
  while(match){if(match.userData.environmentKey){match.userData.environmentKey.hit=hit.point;return match.userData.environmentKey;}if(match.userData.mechanism)return "mechanism";if(match.userData.readingIndex!==undefined)return match.userData.readingIndex;match=match.parent}
  let p = ray.intersectObjects([right, left])[0];
  return p ? (p.object === right ? "right" : "left") : "table";
}
