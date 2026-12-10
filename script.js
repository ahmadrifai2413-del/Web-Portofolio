import { mountParticleField } from './hero-field.js';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stack = document.querySelector('.tech-stack');
for (const list of stack.querySelectorAll('.tech-lane ul')) {
  const repeat = list.cloneNode(true);
  repeat.setAttribute('aria-hidden', 'true');
  list.after(repeat);
}
stack.classList.add('is-ready');
const stackToggle = stack.querySelector('.tech-toggle');
stackToggle.hidden = false;
stackToggle.addEventListener('click', () => {
  const paused = stack.classList.toggle('is-paused');
  stackToggle.textContent = paused ? 'Play animation' : 'Pause animation';
});
new IntersectionObserver(([entry]) => stack.classList.toggle('in-view', entry.isIntersecting)).observe(stack);
const navigation = document.querySelector('.navigation');
const navLinks = [...navigation.querySelectorAll('a')];
const opening = document.querySelector('.opening');
const bound = document.querySelector('.bound');
const sections = navLinks.map(link => document.querySelector(link.hash));
const collections = [...document.querySelectorAll('.collection')];
const collectionLinks = [...document.querySelectorAll('.archive-nav a')];
const clamp = value => Math.max(0, Math.min(1, value));

const root = document.documentElement;
const cloudPassage = document.querySelector('.cloud-passage');
const cloudLayers = [...cloudPassage.querySelectorAll('.cloud')];
mountParticleField(opening, opening.querySelector('.opening-art'), reducedMotion);
const aboutField = document.querySelector('.about-field');
mountParticleField(aboutField.parentElement, aboutField, reducedMotion, true);
const cloudReady = cloudLayers[0].decode();
root.classList.add('has-passage');
cloudReady.catch(() => {
  root.classList.remove('has-passage');
  opening.inert = false;
  scheduleScroll();
});

function runIntroduction() {
  if (!root.classList.contains('introducing')) return;
  const curtain = document.querySelector('.intro-curtain');
  if (window.scrollY > 0 || getComputedStyle(curtain).visibility === 'hidden') {
    root.classList.remove('introducing');
    return;
  }
  const events = new AbortController();
  let settled = 0;
  let finished = false;
  const start = performance.now();
  function removeCurtain() {
    root.classList.remove('introducing', 'intro-ready');
    events.abort();
    clearTimeout(deadline);
  }
  function finish() {
    if (finished || !root.classList.contains('introducing')) return;
    if (getComputedStyle(curtain).visibility === 'hidden') { removeCurtain(); return; }
    finished = true;
    root.classList.add('intro-ready');
    curtain.addEventListener('animationend', event => {
      if (event.target === curtain) removeCurtain();
    }, { signal: events.signal });
  }
  const deadline = setTimeout(finish, 1250);
  for (const event of ['keydown', 'pointerdown', 'wheel', 'touchstart', 'scroll', 'pagehide']) {
    window.addEventListener(event, removeCurtain, { once: true, passive: true, signal: events.signal });
  }
  const images = [cloudReady];
  Promise.allSettled(images.map(ready => ready.then(() => {
    curtain.style.setProperty('--ready', ++settled / images.length);
  }))).then(() => {
    setTimeout(finish, Math.max(0, 280 - (performance.now() - start)));
  });
}
runIntroduction();

// Values are offsets from viewport center. All layers arrive from outside
// the frame, overlap at the scene cut, then exit on different trajectories.
const cloudPaths = [
  { start: [-140, 112], cover: [-34, -35], end: [-158, -158], delay: .06, flip: 1 },
  { start: [145, 115], cover: [29, -31], end: [148, -173], delay: .20, flip: -1 },
  { start: [-8, 225], cover: [-6, -37], end: [28, -254], delay: .32, flip: 1 }
];
function smoothStep(value) {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
}
function paintPassage(distance) {
  const enabled = !reducedMotion.matches && root.classList.contains('has-passage');
  const past = enabled && distance >= 1;
  opening.classList.toggle('opening-past', past);
  opening.inert = past;
  const visible = enabled && distance > .06 && distance < 1.50;
  cloudPassage.classList.toggle('in-view', visible);
  if (!enabled) return;
  if (!past) opening.style.setProperty('--zoom', 1 + clamp(distance) * .046);
  if (!visible) return;
  const travelWidth = Math.max(window.innerWidth, opening.offsetHeight * 1.38);
  cloudPaths.forEach((path, index) => {
    const approach = smoothStep((distance - path.delay) / (.98 - path.delay));
    const departure = smoothStep((distance - 1.02) / (.42 + index * .03));
    const interpolate = (start, cover, end) => start + (cover - start) * approach + (end - cover) * departure;
    const x = interpolate(path.start[0] * travelWidth, path.cover[0] * window.innerWidth, path.end[0] * travelWidth) / 100;
    const y = interpolate(path.start[1], path.cover[1], path.end[1]);
    cloudLayers[index].style.transform =
      'translate(calc(-50% + ' + x + 'px), calc(-50% + ' + y + 'svh)) scaleX(' + path.flip + ')';
  });
}

function selectCollection(id) {
  collections.forEach(panel => { panel.hidden = panel.id !== id; });
  collectionLinks.forEach(link => {
    if (link.hash === '#' + id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function syncCollection() {
  const panel = collections.find(item => '#' + item.id === location.hash);
  if (panel) selectCollection(panel.id);
  else if (!collections.some(item => item.hidden)) selectCollection('projects');
}

syncCollection();
window.addEventListener('hashchange', syncCollection);
window.addEventListener('pageshow', syncCollection);

// Native anchor navigation owns history and scroll restoration. Make each
// destination measurable before the browser performs its default fragment jump.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const panel = collections.find(item => '#' + item.id === link.hash);
  if (panel) selectCollection(panel.id);
});
window.addEventListener('popstate', syncCollection);

function enhanceFolder(fallbackLink) {
  const unit = document.createElement('div');
  unit.className = 'folder-unit';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'folder';
  const id = fallbackLink.hash.slice(1);
  const label = id === 'projects' ? 'projects' : 'certificates';
  button.setAttribute('aria-label', 'Preview ' + label + ' folder');
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-controls', id + '-action');
  button.append(...fallbackLink.childNodes);
  const action = document.createElement('a');
  action.className = 'folder-action text-link';
  action.id = id + '-action';
  action.href = fallbackLink.hash;
  action.textContent = 'View ' + label + ' →';
  action.hidden = true;
  unit.append(button, action);
  fallbackLink.replaceWith(unit);

  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    action.hidden = !open;
  }
  button.addEventListener('click', () => setOpen(action.hidden));
  unit.addEventListener('keydown', event => {
    if (event.key === 'Escape') { setOpen(false); button.focus(); }
  });
}
document.querySelectorAll('a.folder').forEach(enhanceFolder);

const activeMarker = .34;
let pendingFrame = 0;
let currentSection;
function paintScroll() {
  pendingFrame = 0;
  const height = window.innerHeight;
  const distance = -opening.getBoundingClientRect().top / Math.max(1, opening.offsetHeight);
  paintPassage(distance);
  const active = sections.filter(section => section.getBoundingClientRect().top <= height * activeMarker).at(-1) || sections[0];
  const lastPage = window.scrollY + height >= document.documentElement.scrollHeight - 2;
  const showingOpening = root.classList.contains('has-passage') && !reducedMotion.matches && distance < 1;
  const id = lastPage ? sections.at(-1).id : showingOpening ? 'home' : active.id;
  if (id !== currentSection) {
    currentSection = id;
    navLinks.forEach(link => {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  const paperTop = document.querySelector('#portfolio').getBoundingClientRect().top;
  navigation.classList.toggle('on-paper', paperTop < height * .30);
  if (reducedMotion.matches) return;

  const bounds = bound.getBoundingClientRect();
  if (bounds.bottom > 0 && bounds.top < height) {
    const progress = clamp(-bounds.top / Math.max(1, bounds.height - bound.firstElementChild.offsetHeight));
    bound.style.setProperty('--bound-scale', 1 + 38 * progress ** 3);
    bound.style.setProperty('--bound-paper', clamp((progress - .62) / .34));
  }
}
function scheduleScroll() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(paintScroll);
}
window.addEventListener('scroll', scheduleScroll, { passive: true });
window.addEventListener('resize', scheduleScroll);
window.addEventListener('pageshow', scheduleScroll);
reducedMotion.addEventListener('change', scheduleScroll);
paintScroll();

if ('IntersectionObserver' in window) {
  const entryObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('entered');
        entryObserver.unobserve(entry.target);
      }
    }
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(element => entryObserver.observe(element));
}

function setupPortrait(stage) {
  const hint = document.querySelector('#portrait-hint');
  const coarse = matchMedia('(pointer: coarse)');
  function updateHint(active) {
    hint.textContent = active ? 'Select to return to Ahmad' : coarse.matches ? 'Tap to reveal Doctor Doom' : 'Move to reveal · Select to hold';
    hint.hidden = false;
  }
  let locked = false;
  let hovering = false;
  let radius = 0;
  let x = .5, y = .28;
  let targetX = x, targetY = y;
  let frame = 0, previousTime = 0;
  let width = stage.clientWidth, height = stage.clientHeight;

  function draw(time) {
    const elapsed = previousTime ? Math.min(64, time - previousTime) : 16;
    previousTime = time;
    const radiusGoal = locked ? Math.hypot(width, height) + 20 : hovering ? width * .255 : 0;
    const weight = reducedMotion.matches ? 1 : 1 - Math.exp(-elapsed / (locked ? 120 : 62));
    x += (targetX - x) * weight;
    y += (targetY - y) * weight;
    radius += (radiusGoal - radius) * weight;
    const moving = Math.abs(targetX - x) * width + Math.abs(targetY - y) * height + Math.abs(radiusGoal - radius) > .25;
    if (!moving) { x = targetX; y = targetY; radius = radiusGoal; }
    stage.style.setProperty('--x', x * 100 + '%');
    stage.style.setProperty('--y', y * 100 + '%');
    stage.style.setProperty('--radius', radius + 'px');
    frame = moving ? requestAnimationFrame(draw) : 0;
    if (!moving) previousTime = 0;
  }
  function update() { if (!frame) frame = requestAnimationFrame(draw); }
  function track(event) {
    const rect = stage.getBoundingClientRect();
    width = rect.width; height = rect.height;
    targetX = clamp((event.clientX - rect.left) / width);
    targetY = clamp((event.clientY - rect.top) / height);
    hovering = event.pointerType !== 'touch';
    update();
  }
  function lock(value) {
    locked = value;
    updateHint(value);
    stage.setAttribute('aria-pressed', String(value));
    update();
  }
  stage.addEventListener('pointerenter', track);
  stage.addEventListener('pointermove', track);
  stage.addEventListener('pointerleave', () => { hovering = false; update(); });
  stage.addEventListener('pointercancel', () => { hovering = false; update(); });
  stage.addEventListener('click', event => {
    if (event.detail === 0) { targetX = .5; targetY = .28; }
    hovering = false;
    lock(!locked);
  });
  stage.addEventListener('keydown', event => {
    if (event.key === 'Escape') { hovering = false; lock(false); }
  });
  window.addEventListener('resize', () => { width = stage.clientWidth; height = stage.clientHeight; update(); });
  reducedMotion.addEventListener('change', update);
  coarse.addEventListener('change', () => updateHint(locked));
  updateHint(false);
  stage.disabled = false;
}
const portrait = document.querySelector('#portrait');
portrait.querySelector('.portrait-reveal img').decode().then(() => setupPortrait(portrait)).catch(() => {
  portrait.closest('.portrait-column').querySelector('.portrait-hint').hidden = true;
});

const form = document.querySelector('form');
const status = document.querySelector('#contact-status');
form.addEventListener('submit', async event => {
  event.preventDefault();
  const submit = form.querySelector('[type=submit]');
  if (submit.disabled || !form.reportValidity()) return;
  submit.disabled = true;
  form.setAttribute('aria-busy', 'true');
  status.textContent = 'Sending your message…';
  try {
    const response = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Form submission failed');
    form.reset();
    status.textContent = 'Message sent. Thank you for getting in touch.';
  } catch {
    status.textContent = 'Your message could not be sent. Try again or use the email link.';
  } finally {
    submit.disabled = false;
    form.removeAttribute('aria-busy');
  }
});

// Load the isolated 3D scene only when the opening is actually visited.
const lanyardHost = document.querySelector('.lanyard-scene');
const lanyardLoader = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  lanyardLoader.disconnect();
  import('./lanyard/index.js').then(({ mountLanyard }) => {
    lanyardHost.hidden = false;
    return mountLanyard(lanyardHost);
  }).catch(() => { lanyardHost.hidden = true; });
});
lanyardLoader.observe(opening);
