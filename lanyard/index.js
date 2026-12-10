import {
  PerspectiveCamera, Plane, Raycaster, Vector2, Vector3
} from 'three/src/Three.Core.js';
import { BadgeRig, cardHeight, fixedStep, hardware } from './rig.js';
import { makeModel } from './model.js';
import { flatRenderer } from './software.js';
import './lanyard.css';

export async function mountLanyard(host) {
  const rig = new BadgeRig();
  const canvas = host.querySelector('canvas');
  const handle = host.querySelector('button');
  const hero = host.closest('#home');
  const sticky = host.parentElement;
  const title = sticky.querySelector('.opening-title');
  const nav = document.querySelector('.navigation nav');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const camera = new PerspectiveCamera();
  const pick = new Raycaster(), pointer = new Vector2();
  const dragPlane = new Plane(new Vector3(0,0,1),0);
  const point = new Vector3(), grabStart = new Vector3(), mouseStart = new Vector3();
  const localCorners = [[-.51,.01],[.51,.01],[.51,-cardHeight-.01],[-.51,-cardHeight-.01]];
  const corners = localCorners.map(() => new Vector3());
  const projected = localCorners.map(() => new Vector3());
  let width, height, units, anchor, maxHeight;
  let pointerId = null, frame = 0, previous = 0, accumulator = 0, quietTime = 0;
  let inView = false, asleep = true, contextAvailable = true;
  const options = { alpha:true, antialias:true, powerPreference:'low-power', premultipliedAlpha:true };
  const context = canvas.getContext('webgl2',options);
  const [model, gpu] = await Promise.all([
    makeModel(rig), context ? import('./webgl.js') : null
  ]);
  const renderer = gpu ? gpu.webglRenderer(canvas, context, model.scene, camera)
    : flatRenderer(canvas, model, rig, camera);

  function draw() {
    model.update();
    model.badge.updateMatrixWorld();
    for (let i=0;i<4;i++) {
      const [x,y] = localCorners[i];
      corners[i].set(x,y-hardware,.032).applyMatrix4(model.badge.matrixWorld);
      const v = projected[i].copy(corners[i]).project(camera);
      v.set((v.x+1)*width/2,(1-v.y)*height/2,0);
    }
    renderer.draw();
    const xs=projected.map(p=>p.x), ys=projected.map(p=>p.y);
    const l=Math.min(...xs),t=Math.min(...ys);
    handle.style.transform='translate('+l+'px,'+t+'px)';
    handle.style.width=Math.max(4,Math.max(...xs)-l)+'px';
    handle.style.height=Math.max(4,Math.max(...ys)-t)+'px';
    handle.style.clipPath='polygon('+projected.map(p=>(p.x-l)+'px '+(p.y-t)+'px').join(',')+')';
  }

  function mayRun() {
    return contextAvailable && inView && !document.hidden && !hero.inert && !hero.classList.contains('opening-past');
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame=0; previous=0; accumulator=0;
  }
  function animate(now) {
    frame=0;
    if (!mayRun()) { stop(); return; }
    if (previous) renderer.frameTime?.(now - previous);
    accumulator+=previous ? Math.min((now-previous)/1000,.12) : fixedStep;
    previous=now;
    while (accumulator>=fixedStep) {
      const speed=rig.advance();
      quietTime=speed<.000000035 && !rig.drag ? quietTime+fixedStep : 0;
      accumulator-=fixedStep;
    }
    if (quietTime > .35) renderer.rest?.();
    draw();
    if (quietTime > .35) {
      asleep=true; stop();
    } else frame=requestAnimationFrame(animate);
  }
  function wake() {
    quietTime=0; asleep=false;
    if (mayRun() && !frame) frame=requestAnimationFrame(animate);
  }

  function release(event) {
    if (pointerId === null || (event && event.pointerId !== pointerId)) return;
    const id=pointerId;
    pointerId=null;
    rig.drag=null;
    if (handle.hasPointerCapture(id)) handle.releasePointerCapture(id);
    handle.classList.remove('held');
    if (reduced.matches) { rig.reset(rig.length); draw(); asleep=true; stop(); }
    else wake();
  }

  function resize() {
    const area=sticky.getBoundingClientRect();
    const text=title.getBoundingClientRect();
    const mobile=innerWidth<=700;
    const upperRoom=text.top-area.top-12;
    const aboveTitle=mobile && upperRoom>=155;
    const left=aboveTitle ? area.width*.34 : Math.max(area.width*.51,text.right-area.left+12);
    const right=aboveTitle ? 0 : area.width*.012;
    width=Math.max(32,area.width-left-right);
    height=aboveTitle ? upperRoom : area.height*.84;
    host.style.left=left+'px';
    host.style.width=width+'px';
    host.style.height=height+'px';
    const widthFraction = aboveTitle ? .50 : height > 1.8*width ? .57 : .43;
    units=Math.min(width*widthFraction,height*.35,320);
    const centerY = aboveTitle ? height*.64 : area.height*.545;
    const length=Math.max(.60,Math.min(height*.91/units-cardHeight-hardware,centerY/units-cardHeight/2-hardware));
    anchor=width*(aboveTitle ? .55 : .54);
    maxHeight=height/units;
    const distance=9;
    camera.fov=2*Math.atan(height/(2*units*distance))*180/Math.PI;
    camera.aspect=width/height; camera.near=.1; camera.far=40;
    camera.position.set((width/2-anchor)/units,-maxHeight/2,distance);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
    release();
    rig.reset(length);
    renderer.size(width,height);
    const header=nav.getBoundingClientRect();
    // The strap can emerge on either side of the floating nav on a phone.
    // Cut out its silhouette, so the canvas never paints through the nav.
    const h=host.getBoundingClientRect();
    const x=header.left-h.left-2,y=header.top-h.top-2;
    const w=header.width+4,b=header.height+4,r=b/2;
    host.style.clipPath='path(evenodd, "M0 0H'+width+'V'+height+'H0Z M'+(x+r)+' '+y+'h'+(w-2*r)+'a'+r+' '+r+' 0 0 1 0 '+b+'h'+(2*r-w)+'a'+r+' '+r+' 0 0 1 0 '+(-b)+'Z")';
    draw(); host.classList.add('ready');
    if (!reduced.matches) {
      rig.kick(.74,.53);
      wake();
    } else { asleep=true; stop(); }
  }

  function aim(e) {
    const box=host.getBoundingClientRect();
    pointer.set((e.clientX-box.left)/width*2-1,1-(e.clientY-box.top)/height*2);
    pick.setFromCamera(pointer,camera);
  }
  function drag(e) {
    if (e.pointerId!==pointerId) return;
    aim(e);
    if (!pick.ray.intersectPlane(dragPlane,point)) return;
    const goal=rig.drag.goal.copy(point).sub(mouseStart).add(grabStart);
    goal.x=Math.max((-anchor/units)+.32,Math.min((width-anchor)/units-.32,goal.x));
    goal.y=Math.min(-.22,Math.max(-maxHeight+.18,goal.y));
    goal.z=Math.min(.8,.17+.34*Math.abs(goal.x-grabStart.x));
    if (reduced.matches) {
      // Follow the hand in small static solves, with no released oscillation.
      for(let i=0;i<20;i++) rig.advance();
      draw(); return;
    }
    wake();
  }
  handle.addEventListener('pointerdown',e=>{
    if (pointerId!==null || e.button!==0) return;
    aim(e);
    // Intersect the displayed face, retaining the actual material point
    // under the pointer when a moving card is picked up a second time.
    point.copy(rig.eye.p).addScaledVector(rig.normal,.034);
    dragPlane.setFromNormalAndCoplanarPoint(rig.normal,point);
    if (!pick.ray.intersectPlane(dragPlane,grabStart)) return;
    dragPlane.setFromNormalAndCoplanarPoint(new Vector3(0,0,1),grabStart);
    mouseStart.copy(grabStart);
    rig.grab(grabStart);
    pointerId=e.pointerId; handle.setPointerCapture(pointerId);
    handle.classList.add('held');
    drag(e);
  });
  handle.addEventListener('pointermove',drag);
  for (const name of ['pointerup','pointercancel','lostpointercapture']) handle.addEventListener(name,release);
  handle.addEventListener('keydown',e=>{
    if (!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)) return;
    e.preventDefault();
    if (reduced.matches || pointerId!==null || e.repeat) return;
    rig.kick(e.key==='ArrowLeft' ? -3.2 : 3.2,2.6); wake();
  });
  handle.addEventListener('click', e => {
    if (e.detail === 0 && !reduced.matches && !rig.drag) { rig.kick(3.2, 2.6); wake(); }
  });
  function visibility() {
    if (!mayRun()) { release(); stop(); }
    else if (!asleep && !reduced.matches) wake();
  }
  new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility();}).observe(hero);
  new MutationObserver(visibility).observe(hero,{attributes:true,attributeFilter:['inert','class']});
  window.addEventListener('blur',()=>release());
  document.addEventListener('visibilitychange',visibility);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();contextAvailable=false;release();stop();host.classList.remove('ready');});
  canvas.addEventListener('webglcontextrestored',()=>{contextAvailable=true;resize();});
  reduced.addEventListener('change',resize);
  const sizing=new ResizeObserver(resize);
  sizing.observe(sticky); sizing.observe(title); sizing.observe(nav);
  resize();
}
