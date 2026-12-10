import { WebGLRenderer } from 'three/src/renderers/WebGLRenderer.js';

// Kept in its own chunk so the canvas fallback never downloads the GPU backend.
export function webglRenderer(canvas, context, scene, camera) {
  const gl = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  gl.setClearColor(0x000000, 0);
  let slowFrames = 0;
  const fullRatio = Math.min(window.devicePixelRatio || 1, 1.65);
  return {
    size(width, height) {
      gl.setPixelRatio(fullRatio);
      gl.setSize(width, height, false);
    },
    frameTime(ms) {
      if (ms > 38) slowFrames += 1;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames >= 6 && gl.getPixelRatio() > .75) {
        gl.setPixelRatio(Math.max(.75, gl.getPixelRatio() * .8));
        slowFrames = 0;
      }
    },
    rest() { slowFrames = 0; gl.setPixelRatio(fullRatio); },
    draw() { gl.render(scene, camera); }
  };
}
