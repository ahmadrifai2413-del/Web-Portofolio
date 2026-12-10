import {
  AmbientLight, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry,
  CubeTexture, DirectionalLight, DoubleSide, DynamicDrawUsage, ExtrudeGeometry,
  Float32BufferAttribute, Group, Matrix4, Mesh, MeshPhongMaterial, MixOperation,
  Path, PlaneGeometry, MeshBasicMaterial, RepeatWrapping, Scene, Shape, SRGBColorSpace,
  TorusGeometry, TubeGeometry, Vector3
} from 'three/src/Three.Core.js';
import { cardHeight, hardware } from './rig.js';
import photoURL from '../assets/ahmad.webp';
import portraitMaskURL from '../assets/portrait-mask.svg';

function surface(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas;
}

function lettering(ctx, text, x, y, font, color, spacing = 0) {
  ctx.font = font;
  ctx.fillStyle = color;
  for (const ch of text) {
    ctx.fillText(ch, x, y);
    x += ctx.measureText(ch).width + spacing;
  }
}

function printFace(portrait, back) {
  const canvas = surface(768, 1090);
  const ctx = canvas.getContext('2d');
  const wash = ctx.createLinearGradient(0, 0, 768, 1090);
  wash.addColorStop(0, '#262931');
  wash.addColorStop(.55, '#121419');
  wash.addColorStop(1, '#090a0d');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, 768, 1090);
  const left = 65;
  lettering(ctx, 'DIGITAL PORTFOLIO', left, 143, '500 27px Arial', '#ffffff', 3.1);
  ctx.fillStyle = '#83dfff';
  ctx.fillRect(left, 168, 638, 2);
  if (!back) {
    const light = ctx.createRadialGradient(505, 530, 5, 430, 500, 540);
    light.addColorStop(0, '#414b58');
    light.addColorStop(1, '#15181e');
    ctx.fillStyle = light;
    ctx.fillRect(0, 190, 768, 725);
    ctx.drawImage(portrait, 0, 345, 941, 1130, 42, 236, 696, 836);
    const shade = ctx.createLinearGradient(0, 580, 0, 990);
    shade.addColorStop(0, 'rgba(11,13,16,0)');
    shade.addColorStop(.60, 'rgba(11,13,16,.86)');
    shade.addColorStop(1, '#0b0d10');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 580, 768, 510);
    lettering(ctx, 'Ahmad Rifai', left - 4, 853, '97px Georgia', '#ffffff', -4);
  } else {
    lettering(ctx, 'AR', left - 8, 677, 'italic 270px Georgia', '#c6d8e5', -19);
    lettering(ctx, 'Ahmad Rifai', left, 846, '78px Georgia', '#ffffff', -2);
  }
  ctx.fillStyle = '#83dfff';
  ctx.fillRect(left, 891, 638, 2);
  lettering(ctx, 'Web Developer', left, 958, '42px Arial', '#ffffff');
  lettering(ctx, 'Informatics Student', left, 1010, '31px Arial', '#e0e7ef');
  ctx.strokeStyle = '#86ddff';
  ctx.lineWidth = 4;
  ctx.shadowColor = '#279ef6';
  ctx.shadowBlur = 9;
  ctx.beginPath();
  ctx.roundRect(12, 12, 744, 1066, 34);
  ctx.stroke();
  return canvas;
}

function rounded(w, h, radius, target = new Shape()) {
  const x = -w / 2, y = -h / 2;
  target.moveTo(x + radius, y);
  target.lineTo(-x - radius, y);
  target.quadraticCurveTo(-x, y, -x, y + radius);
  target.lineTo(-x, -y - radius);
  target.quadraticCurveTo(-x, -y, -x - radius, -y);
  target.lineTo(x + radius, -y);
  target.quadraticCurveTo(x, -y, x, -y - radius);
  target.lineTo(x, y + radius);
  target.quadraticCurveTo(x, y, x + radius, y);
  return target;
}

function cardShape(w, h, thickness) {
  const outline = rounded(w, h, .058);
  const slot = rounded(.17, .032, .015, new Path());
  const hole = new Path(slot.getPoints(30).map(p => { p.y += cardHeight / 2 - .075; return p; }));
  outline.holes.push(hole);
  const geo = new ExtrudeGeometry(outline, {
    depth: thickness, bevelEnabled: true, bevelThickness: .007,
    bevelSize: .008, bevelSegments: 3, curveSegments: 12
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function ink(canvas) {
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function softboxes() {
  const faces = Array.from({ length: 6 }, (_, i) => {
    const c = surface(96, 96), ctx = c.getContext('2d');
    const light = ctx.createLinearGradient(0, 0, 78, 96);
    const bright = [0, 2, 4].includes(i);
    light.addColorStop(0, '#292c28');
    light.addColorStop(.30, bright ? '#edf0e8' : '#777974');
    light.addColorStop(.56, bright ? '#9fa59b' : '#383c36');
    light.addColorStop(.59, '#242822');
    light.addColorStop(1, '#5c625a');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 96, 96);
    return c;
  });
  const map = new CubeTexture(faces);
  map.colorSpace = SRGBColorSpace;
  map.needsUpdate = true;
  return map;
}

function ribbonTexture() {
  const c = surface(96, 384), ctx = c.getContext('2d');
  ctx.fillStyle = '#111319';
  ctx.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < c.height; y += 4) {
    for (let x = -4; x < c.width; x += 6) {
      ctx.fillStyle = (x + y) % 3 ? '#363941' : '#1b1d23';
      ctx.fillRect(x + (y % 8 ? 3 : 0), y, 4, 1.5);
    }
  }
  for (const x of [3, 88]) {
    ctx.fillStyle = '#38baff';
    ctx.fillRect(x, 0, 5, c.height);
    ctx.fillStyle = '#c6f9ff';
    for (let y = 0; y < c.height; y += 12) ctx.fillRect(x, y, 1.8, 6);
  }
  ctx.translate(48, 192);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px Arial';
  ctx.fillText('A H M A D   R I F A I', 0, 7);
  const tex = ink(c);
  tex.wrapT = RepeatWrapping;
  return tex;
}

function tube(group, material, points, radius) {
  const curve = new CatmullRomCurve3(points.map(p => new Vector3(...p)));
  const mesh = new Mesh(new TubeGeometry(curve, 28, radius, 8, false), material);
  group.add(mesh);
}

// Each row has a slight convex cross section. The ribbon follows the seven
// physical links while its lower end twists with the clasp.
function makeRibbon(rig) {
  const rows = 28, cols = 3;
  const geometry = new BufferGeometry();
  const attribute = new Float32BufferAttribute(new Float32Array((rows + 1) * cols * 3), 3);
  attribute.setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', attribute);
  const uv = [], indices = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j < cols; j++) {
      uv.push(j / 2, 1 - i / rows);
      if (i === rows || j === 2) continue;
      const k = i * cols + j;
      indices.push(k, k + cols, k + 1, k + 1, k + cols, k + cols + 1);
    }
  }
  geometry.setIndex(indices);
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  const map = ribbonTexture();
  const mesh = new Mesh(geometry, new MeshPhongMaterial({ map, side: DoubleSide, specular: 0x30343e, shininess: 13 }));
  mesh.frustumCulled = false;
  const curve = new CatmullRomCurve3(rig.rope);
  const pos = new Vector3(), tangent = new Vector3(), side = new Vector3();
  function update() {
    curve.points = rig.rope;
    const twist = Math.atan2(rig.across.z, rig.across.x);
    map.repeat.y = Math.max(1, rig.length * 2.4);
    for (let i = 0; i <= rows; i++) {
      const t = i / rows;
      curve.getPoint(t, pos);
      curve.getTangent(t, tangent);
      const angle = (1-t)*.26 + t*twist;
      side.set(Math.cos(angle), 0, Math.sin(angle));
      side.addScaledVector(tangent, -side.dot(tangent)).normalize();
      pos.addScaledVector(tangent, .016*t*t);
      for (let j = 0; j < cols; j++) {
        const w = (j - 1) * .061;
        attribute.setXYZ(i*cols+j, pos.x+side.x*w, pos.y+side.y*w, pos.z+side.z*w+(j === 1 ? .004 : 0));
      }
    }
    attribute.needsUpdate = true;
    geometry.computeVertexNormals();
  }
  return { mesh, update };
}

export async function makeModel(rig) {
  const photo = new Image();
  photo.src = photoURL;
  await photo.decode();
  const mask = new Image();
  mask.src = portraitMaskURL;
  await mask.decode();
  const portrait = surface(photo.naturalWidth, photo.naturalHeight);
  const ctx = portrait.getContext('2d');
  ctx.drawImage(photo, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(mask, 0, 0, portrait.width, portrait.height);
  const scene = new Scene();
  const badge = new Group();
  scene.add(badge);
  const env = softboxes();
  const nickel = new MeshPhongMaterial({ color: 0xc3c7cf, specular: 0xffffff, shininess: 100,
    envMap: env, combine: MixOperation, reflectivity: .74 });
  const edge = new MeshPhongMaterial({ color: 0x263540, specular: 0xa3c8dc, shininess: 65,
    envMap: env, combine: MixOperation, reflectivity: .22 });
  const body = new Mesh(cardShape(1, cardHeight, .047), edge);
  body.position.y = -hardware - cardHeight/2;
  badge.add(body);

  // A small pre-baked contact shadow avoids filtering the whole transparent
  // WebGL canvas on every frame. Its offset follows the right-hand key light.
  const shadowInk = surface(128, 180);
  const shadowCtx = shadowInk.getContext('2d');
  shadowCtx.shadowColor = '#050704';
  shadowCtx.shadowBlur = 8;
  shadowCtx.fillStyle = '#050704';
  shadowCtx.beginPath();
  shadowCtx.roundRect(10,10,108,156,6);
  shadowCtx.fill();
  const shadow = new Mesh(new PlaneGeometry(1.16,cardHeight*1.16),
    new MeshBasicMaterial({map:ink(shadowInk),transparent:true,opacity:.32,depthWrite:false}));
  shadow.position.set(-.025,body.position.y-.035,-.075);
  badge.add(shadow);


  const front = printFace(portrait, false), back = printFace(portrait, true);
  // Map the two printed faces onto rounded inserts. Vertices keep the slot
  // open and the narrow moulded lip remains visible around the insert.
  for (const [canvas, reverse] of [[front,false],[back,true]]) {
    const w = .963, h = cardHeight-.04;
    const geo = cardShape(w,h,.001);
    const positions = geo.attributes.position, uv = geo.attributes.uv;
    for (let i=0;i<positions.count;i++) uv.setXY(i,positions.getX(i)/w+.5,positions.getY(i)/h+.5);
    const face = new Mesh(geo, new MeshPhongMaterial({ map:ink(canvas), specular:0x474c56, shininess:52 }));
    face.position.set(0,body.position.y,reverse ? -.033 : .033);
    if (reverse) face.rotation.y = Math.PI;
    badge.add(face);
  }

  const bridge = new Mesh(new TorusGeometry(.052,.012,10,32),nickel);
  bridge.scale.set(1.18,.64,1);
  bridge.position.y = -.004;
  badge.add(bridge);
  tube(badge,nickel,[[0,-.032,0],[0,-.07,0],[.009,-.082,.004]],.017);
  tube(badge,nickel,[[.003,-.078,0],[-.027,-.107,.007],[-.042,-.207,.029],[-.031,-.297,.051],
    [.003,-.307,.047],[.026,-.303,.001],[.038,-.302,-.045],[.043,-.232,-.046],[.024,-.178,-.017]],.013);
  tube(badge,nickel,[[.024,-.180,-.017],[.025,-.15,-.012],[.014,-.111,-.002],[.003,-.084,0]],.009);
  const rivet = new Mesh(new CircleGeometry(.015,16),nickel);
  rivet.position.set(.013,-.119,.013);
  badge.add(rivet);

  const ribbon = makeRibbon(rig);
  scene.add(ribbon.mesh);
  scene.add(new AmbientLight(0xf7f7fa,1.27));
  const key = new DirectionalLight(0xffffff,2.05);
  key.position.set(3,4,5);
  const fill = new DirectionalLight(0xc5d8ef,.95);
  fill.position.set(-3,1,-2);
  scene.add(key,fill);
  const basis = new Matrix4();
  const fittings = badge.children.filter(child => child.material === nickel);
  return { scene, badge, front, back, fittings, ribbon: ribbon.mesh, update() {
    basis.makeBasis(rig.across,rig.up,rig.normal);
    badge.quaternion.setFromRotationMatrix(basis);
    badge.position.copy(rig.eye.p);
    ribbon.update();
  } };
}
