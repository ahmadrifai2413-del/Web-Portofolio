import { Vector3 } from 'three/src/Three.Core.js';
import { cardHeight, hardware } from './rig.js';

// Keep the same constraint solver and grab geometry on WebGL-disabled browsers.
export function flatRenderer(canvas, model, rig, camera) {
  const ctx = canvas.getContext('2d');
  let width, height, ratio;
  const v = new Vector3();
  function screen(point) {
    v.copy(point).project(camera);
    return [(v.x+1)*width/2,(1-v.y)*height/2];
  }
  function local(x,y,z=0) {
    return screen(new Vector3(x,y,z).applyMatrix4(model.badge.matrixWorld));
  }
  function line(points,color,weight) {
    ctx.beginPath();
    points.forEach(([x,y],i)=>i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle=color; ctx.lineWidth=weight; ctx.stroke();
  }
  function draw() {
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    const [a,b]=[local(-.5,-hardware),local(.5,-hardware)];
    const scale=Math.max(5,Math.hypot(a[0]-b[0],a[1]-b[1]));
    const attr = model.ribbon.geometry.attributes.position;
    const tile = model.ribbon.material.map.image;
    const rows = attr.count / 3 - 1;
    const repeat = model.ribbon.material.map.repeat.y;
    for (let i = 0; i < rows; i++) {
      const left = screen(v.fromBufferAttribute(attr, i*3));
      const right = screen(v.fromBufferAttribute(attr, i*3+2));
      const next = screen(v.fromBufferAttribute(attr, (i+1)*3));
      const start = ((i/rows)*repeat % 1)*tile.height;
      const length = Math.min(tile.height-start, tile.height*repeat/rows);
      if (length <= 0) continue;
      ctx.save();
      ctx.transform((right[0]-left[0])/tile.width,(right[1]-left[1])/tile.width,
        (next[0]-left[0])/length,(next[1]-left[1])/length,left[0],left[1]);
      ctx.drawImage(tile,0,start,tile.width,length,0,0,tile.width,length*1.06);
      ctx.restore();
    }
    ctx.lineJoin='round';
    const back=rig.normal.dot(v.copy(camera.position).sub(rig.eye.p))<0;
    const sign=back ? -1 : 1;
    const [tl,tr,bl,br]=[local(-sign*.5,-hardware),local(sign*.5,-hardware),
      local(-sign*.5,-hardware-cardHeight),local(sign*.5,-hardware-cardHeight)];
    line([tl,tr,br,bl,tl],'#777d70',Math.max(2,scale*.025));
    const face=back ? model.back : model.front;
    // Two triangles retain the perspective of the far edge as the card turns.
    function triangle(p,x,y,invert) {
      const s=invert ? -1 : 1;
      ctx.save();
      ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...x);ctx.lineTo(...y);ctx.closePath();ctx.clip();
      ctx.transform((x[0]-p[0])*s/face.width,(x[1]-p[1])*s/face.width,
        (y[0]-p[0])*s/face.height,(y[1]-p[1])*s/face.height,p[0],p[1]);
      ctx.drawImage(face,invert ? -face.width : 0,invert ? -face.height : 0);
      ctx.restore();
    }
    triangle(tl,tr,bl,false); triangle(br,bl,tr,true);
    for (const fitting of model.fittings) {
      const geo = fitting.geometry;
      let points;
      if (geo.type === 'TubeGeometry') {
        points = geo.parameters.path.getPoints(18);
      } else if (geo.type === 'TorusGeometry') {
        points = Array.from({length:25}, (_, i) => new Vector3(
          Math.cos(i*Math.PI/12)*geo.parameters.radius, Math.sin(i*Math.PI/12)*geo.parameters.radius, 0));
      } else continue;
      const stroke = points.map(p => screen(p.applyMatrix4(fitting.matrixWorld)));
      ctx.lineCap='round';
      line(stroke,'#555c53',Math.max(1.6,scale*.031));
      line(stroke,'#c9cdbf',Math.max(1,scale*.016));
    }
  }
  return {
    size(w,h) {
      width=w;height=h;ratio=Math.min(window.devicePixelRatio || 1,1.65);
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    },draw
  };
}
