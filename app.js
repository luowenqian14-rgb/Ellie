import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Small, original winter sky: drawn locally so the page stays quiet on mobile.
const skyCanvas = $('sky-canvas');
const skyCtx = skyCanvas.getContext('2d', { alpha: true });
let snow = [];
let skyWidth = 0;
let skyHeight = 0;
let lastSky = 0;
function resizeSky() {
  const dpr = Math.min(devicePixelRatio || 1, 1.5);
  skyWidth = innerWidth;
  skyHeight = innerHeight;
  skyCanvas.width = Math.round(skyWidth * dpr);
  skyCanvas.height = Math.round(skyHeight * dpr);
  skyCanvas.style.width = `${skyWidth}px`;
  skyCanvas.style.height = `${skyHeight}px`;
  skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const amount = matchMedia('(max-width: 680px)').matches ? 35 : 72;
  snow = Array.from({ length: amount }, () => ({ x: Math.random() * skyWidth, y: Math.random() * skyHeight, r: .5 + Math.random() * 1.5, v: .13 + Math.random() * .42, d: (Math.random() - .5) * .22, a: .12 + Math.random() * .38, p: Math.random() * 6.28 }));
}
function drawSky(now) {
  requestAnimationFrame(drawSky);
  if (now - lastSky < (reducedMotion ? 1000 : 35)) return;
  lastSky = now;
  skyCtx.clearRect(0, 0, skyWidth, skyHeight);
  for (const flake of snow) {
    skyCtx.globalAlpha = flake.a;
    skyCtx.fillStyle = '#e9eadb';
    skyCtx.beginPath();
    skyCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    skyCtx.fill();
    if (!reducedMotion) {
      flake.y += flake.v;
      flake.x += flake.d + Math.sin(now / 1700 + flake.p) * .16;
      if (flake.y > skyHeight + 4) { flake.y = -4; flake.x = Math.random() * skyWidth; }
      if (flake.x < -4) flake.x = skyWidth + 4;
      if (flake.x > skyWidth + 4) flake.x = -4;
    }
  }
  skyCtx.globalAlpha = 1;
}
resizeSky();
addEventListener('resize', resizeSky, { passive: true });
requestAnimationFrame(drawSky);

// Accept the common birthday formats without saving the entered value.
function isElliesBirthday(raw) {
  const value = raw.trim().toLowerCase().replace(/,/g, ' ').replace(/\s+/g, ' ');
  const numeric = value.match(/^(\d{1,2})\s*[/.\-]\s*(\d{1,2})$/);
  if (numeric) return Number(numeric[1]) === 9 && Number(numeric[2]) === 19;
  const monthFirst = value.match(/^(september|sept|sep|9)\s+(\d{1,2})(?:st|nd|rd|th)?$/);
  if (monthFirst) return Number(monthFirst[2]) === 19;
  const dayFirst = value.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+(september|sept|sep)$/);
  return Boolean(dayFirst && Number(dayFirst[1]) === 19);
}
const gate = $('gate');
const gift = $('gift');
$('birthday-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const field = $('birthday');
  const hint = $('birthday-hint');
  if (!isElliesBirthday(field.value)) {
    hint.textContent = 'Not quite—try the date that makes you, you.';
    hint.classList.add('error');
    field.setAttribute('aria-describedby', 'birthday-hint');
    field.focus();
    return;
  }
  hint.classList.remove('error');
  gate.classList.add('leaving');
  gift.inert = false;
  gift.classList.add('open');
  window.setTimeout(() => gate.remove(), 1250);
  scatterTree(true);
  audio.currentTime = 0;
  audio.play().then(() => { $('music-status').textContent = 'A little warmth, just for this moment.'; }).catch(() => { $('music-status').textContent = 'Your browser blocked automatic sound. Tap “Play the music” to start it.'; });
  window.setTimeout(() => { scatterTree(false); gift.classList.add('revealed'); }, reducedMotion ? 0 : 2400);
});

// Build the tree from independently generated points. Nothing from the reference project is reused.
const treeCanvas = $('tree-canvas');
const renderer = new THREE.WebGLRenderer({ canvas: treeCanvas, alpha: true, antialias: true, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, matchMedia('(max-width: 680px)').matches ? 1.35 : 1.7));
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, .1, 80);
camera.position.set(0, .1, 9.5);
const tree = new THREE.Group();
tree.scale.setScalar(.84);
tree.position.y = -.12;
scene.add(tree);
const clock = new THREE.Clock();
const mobile = matchMedia('(max-width: 680px)').matches;
const pointCount = mobile ? 4200 : 8600;
const pointPositions = new Float32Array(pointCount * 3);
const wanderPositions = new Float32Array(pointCount * 3);
const pointColors = new Float32Array(pointCount * 3);
const pointSizes = new Float32Array(pointCount);
const pointSeeds = new Float32Array(pointCount);
const palette = [new THREE.Color('#3f8d62'), new THREE.Color('#64ac72'), new THREE.Color('#a5c982'), new THREE.Color('#e1c779'), new THREE.Color('#fff0bc')];
for (let i = 0; i < pointCount; i++) {
  const v = Math.pow(Math.random(), .74);
  const y = -2.22 + v * 4.08;
  const radius = (1 - v) * 1.78 + .075;
  const angle = Math.random() * Math.PI * 2;
  const inside = .52 + Math.random() * .48;
  const j = i * 3;
  pointPositions[j] = Math.cos(angle) * radius * inside;
  pointPositions[j + 1] = y;
  pointPositions[j + 2] = Math.sin(angle) * radius * inside;
  const spread = 2.8 + Math.random() * 2.6;
  const scatterAngle = Math.random() * Math.PI * 2;
  const scatterY = (Math.random() * 2 - 1) * 3.2;
  wanderPositions[j] = Math.cos(scatterAngle) * spread;
  wanderPositions[j + 1] = scatterY;
  wanderPositions[j + 2] = Math.sin(scatterAngle) * spread;
  const color = palette[Math.random() < .79 ? Math.floor(Math.random() * 3) : 3 + Math.floor(Math.random() * 2)];
  pointColors[j] = color.r; pointColors[j + 1] = color.g; pointColors[j + 2] = color.b;
  pointSizes[i] = .9 + Math.random() * 1.55;
  pointSeeds[i] = Math.random() * 6.28;
}
const particleGeometry = new THREE.BufferGeometry();
particleGeometry.setAttribute('position', new THREE.BufferAttribute(pointPositions, 3));
particleGeometry.setAttribute('aWander', new THREE.BufferAttribute(wanderPositions, 3));
particleGeometry.setAttribute('aColor', new THREE.BufferAttribute(pointColors, 3));
particleGeometry.setAttribute('aSize', new THREE.BufferAttribute(pointSizes, 1));
particleGeometry.setAttribute('aSeed', new THREE.BufferAttribute(pointSeeds, 1));
const particleMaterial = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uScatter: { value: 0 }, uPixelRatio: { value: renderer.getPixelRatio() } },
  vertexShader: `uniform float uTime; uniform float uScatter; uniform float uPixelRatio; attribute vec3 aWander; attribute vec3 aColor; attribute float aSize; attribute float aSeed; varying vec3 vColor; varying float vAlpha;
    void main(){ vec3 p=mix(position,aWander,uScatter); p.x += sin(uTime*.52+aSeed)*.052*(1.0-uScatter); p.y += cos(uTime*.38+aSeed*1.7)*.065*(1.0-uScatter); vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv; float pulse=.61+.39*sin(uTime*1.45+aSeed); gl_PointSize=(aSize*(1.0+uScatter*.6)*uPixelRatio)*pulse*(15.0/-mv.z); vColor=aColor; vAlpha=(.68+.3*pulse)*(1.0-uScatter*.17); }`,
  fragmentShader: `varying vec3 vColor; varying float vAlpha; void main(){ float d=length(gl_PointCoord-.5); if(d>.5) discard; float core=1.0-smoothstep(.035,.48,d); float halo=(1.0-smoothstep(.17,.5,d))*.22; gl_FragColor=vec4(vColor, (core+halo)*vAlpha); }`,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
});
const particles = new THREE.Points(particleGeometry, particleMaterial);
tree.add(particles);

// A loose, curved ribbon of tiny lights wraps around the tree.
const ribbonPoints = [];
for (let i = 0; i <= 420; i++) {
  const t = i / 420;
  const y = -2.12 + t * 3.86;
  const radius = (1 - t) * 1.8 + .09;
  const angle = t * Math.PI * 2 * 4.15 - .48;
  ribbonPoints.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
}
const ribbonCurve = new THREE.CatmullRomCurve3(ribbonPoints);
const ribbon = new THREE.Mesh(new THREE.TubeGeometry(ribbonCurve, 380, .007, 5, false), new THREE.MeshBasicMaterial({ color: '#d9bc72', transparent: true, opacity: .22 }));
tree.add(ribbon);
const ribbonBeadData = [];
const beadGeo = new THREE.BufferGeometry();
const beadPos = [];
const beadCols = [];
for (let i = 0; i < (mobile ? 34 : 65); i++) {
  const t = i / (mobile ? 34 : 65);
  const angle = t * Math.PI * 2 * 4.15 - .48;
  const y = -2.12 + t * 3.86;
  const radius = (1 - t) * 1.8 + .09;
  beadPos.push(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
  const color = i % 4 === 0 ? new THREE.Color('#f5df9e') : new THREE.Color('#c7815d');
  beadCols.push(color.r, color.g, color.b);
  ribbonBeadData.push(Math.random() * 6.28);
}
beadGeo.setAttribute('position', new THREE.Float32BufferAttribute(beadPos, 3));
beadGeo.setAttribute('color', new THREE.Float32BufferAttribute(beadCols, 3));
const beadMaterial = new THREE.PointsMaterial({ size: mobile ? .105 : .13, map: glowTexture(), transparent: true, opacity: .9, vertexColors: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
tree.add(new THREE.Points(beadGeo, beadMaterial));

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(.12, 'rgba(250,220,151,.9)'); g.addColorStop(.38, 'rgba(234,190,103,.28)'); g.addColorStop(1, 'rgba(234,190,103,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace; return texture;
}
const starMat = new THREE.MeshBasicMaterial({ color: '#ffebad' });
const starShape = new THREE.Shape();
for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2; const r = i % 2 ? .14 : .34; const x = Math.cos(a) * r; const y = Math.sin(a) * r; if (!i) starShape.moveTo(x, y); else starShape.lineTo(x, y); }
starShape.closePath();
const star = new THREE.Mesh(new THREE.ShapeGeometry(starShape), starMat);
star.position.set(0, 2.12, .02);
tree.add(star);
const starGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color: '#ffe5a0', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
starGlow.position.copy(star.position); starGlow.position.z -= .04; starGlow.scale.set(.58, .58, 1); tree.add(starGlow);
const starHalo = new THREE.PointLight('#f0d18a', 1.5, 6, 2); starHalo.position.copy(star.position); starHalo.position.z += 1; tree.add(starHalo);

let targetRotation = .14;
let rotationY = .14;
let drag = null;
let scatterTarget = 0;
let scatterValue = 0;
let sparkleUntil = 0;
function scatterTree(on, time = 0) {
  scatterTarget = on ? 1 : 0;
  $('scatter-toggle').setAttribute('aria-pressed', String(on));
  $('scatter-toggle').querySelector('span:last-child').textContent = on ? 'Gather the stars' : 'Let the stars wander';
  if (time) window.setTimeout(() => scatterTree(false), time);
}
$('scatter-toggle').addEventListener('click', () => scatterTree(scatterTarget < .5));
function resizeTree() {
  const rect = treeCanvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  renderer.setSize(rect.width, rect.height, false);
  camera.aspect = rect.width / rect.height;
  camera.position.z = rect.width < 680 ? 10.1 : 9.5;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resizeTree).observe(treeCanvas);
addEventListener('resize', resizeTree, { passive: true });
treeCanvas.addEventListener('pointerdown', (event) => { if ($('gift').classList.contains('quiet-view')) return; drag = { x: event.clientX, y: event.clientY, rotation: targetRotation }; treeCanvas.setPointerCapture(event.pointerId); });
treeCanvas.addEventListener('pointermove', (event) => { if (!drag) return; targetRotation = drag.rotation + (event.clientX - drag.x) * .006; tree.rotation.x = THREE.MathUtils.clamp((event.clientY - drag.y) * .002, -.22, .22); });
treeCanvas.addEventListener('pointerup', (event) => { if (!drag) return; const moved = Math.hypot(event.clientX - drag.x, event.clientY - drag.y); drag = null; if (moved < 8) { sparkleUntil = performance.now() + 1500; scatterTree(scatterTarget < .5, 1500); } });
treeCanvas.addEventListener('pointercancel', () => { drag = null; });
treeCanvas.addEventListener('dblclick', () => { sparkleUntil = performance.now() + 1800; scatterTree(true, 1800); });
$('quiet-toggle').addEventListener('click', () => {
  const active = gift.classList.toggle('quiet-view');
  $('quiet-toggle').setAttribute('aria-pressed', String(active));
  $('quiet-toggle').setAttribute('aria-label', active ? 'Exit quiet viewing mode' : 'Enter quiet viewing mode');
  $('quiet-toggle').title = active ? 'Exit quiet viewing mode' : 'Quiet viewing mode';
});
function render(now = 0) {
  requestAnimationFrame(render);
  const elapsed = clock.getElapsedTime();
  particleMaterial.uniforms.uTime.value = reducedMotion ? 0 : elapsed;
  scatterValue += (scatterTarget - scatterValue) * (reducedMotion ? 1 : .022);
  particleMaterial.uniforms.uScatter.value = scatterValue;
  if (!drag) { targetRotation += reducedMotion ? 0 : .00042; rotationY += (targetRotation - rotationY) * .035; }
  tree.rotation.y = rotationY;
  star.rotation.z = Math.sin(elapsed * .45) * .08;
  starGlow.material.opacity = .68 + Math.sin(elapsed * 1.3) * .14;
  starGlow.scale.setScalar(.9 + Math.sin(elapsed * 1.1) * .04 + (now < sparkleUntil ? .14 : 0));
  renderer.render(scene, camera);
}
render();

// Sound only starts after the visitor presses the play control.
const audio = $('christmas-audio');
const musicToggle = $('music-toggle');
audio.volume = .48;
musicToggle.addEventListener('click', async () => {
  if (!audio.paused) { audio.pause(); return; }
  try {
    await audio.play();
    $('music-status').textContent = 'A little warmth, just for this moment.';
  } catch {
    $('music-status').textContent = 'The music could not load, but the rest of your gift is here.';
    $('music-toggle').querySelector('span').textContent = 'Music unavailable';
    showToast('The music couldn’t load. Your Christmas surprise is still here.');
  }
});
audio.addEventListener('play', () => { musicToggle.querySelector('span').textContent = 'Pause the music'; musicToggle.setAttribute('aria-label', 'Pause the music'); });
audio.addEventListener('pause', () => { musicToggle.querySelector('span').textContent = 'Play the music'; musicToggle.setAttribute('aria-label', 'Play the music'); });
audio.addEventListener('error', () => { $('music-status').textContent = 'The music could not load, but the rest of your gift is here.'; });
audio.addEventListener('volumechange', () => { $('volume-control').value = String(Math.round(audio.volume * 100)); });
$('volume-control').addEventListener('input', (event) => { audio.volume = Number(event.currentTarget.value) / 100; });

// A camera is requested only after an explicit click. Frames stay in this tab and are never uploaded or saved.
const cameraButton = $('camera-toggle');
const cameraVideo = $('camera-video');
const cameraStatus = $('camera-status');
let cameraStream = null;
let handLandmarker = null;
let visionRaf = 0;
let lastVisionFrame = 0;
let lastGesture = '';
let lastGestureAt = 0;
function stopCamera() {
  cancelAnimationFrame(visionRaf);
  if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  cameraVideo.srcObject = null;
  cameraButton.querySelector('span:last-child').textContent = 'Try hand gestures';
  cameraButton.setAttribute('aria-label', 'Try hand gestures');
  cameraStatus.textContent = '';
}
function pointDistance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0)); }
function classifyHand(landmarks) {
  const wrist = landmarks[0];
  const scale = Math.max(.001, pointDistance(wrist, landmarks[9]));
  const tips = [8, 12, 16, 20];
  const pips = [6, 10, 14, 18];
  const extended = tips.map((tip, index) => pointDistance(wrist, landmarks[tip]) > pointDistance(wrist, landmarks[pips[index]]) * 1.06);
  const otherOpen = extended.slice(1).filter(Boolean).length >= 2;
  const ok = pointDistance(landmarks[4], landmarks[8]) < scale * .52 && otherOpen;
  const fist = extended.filter(Boolean).length <= 1;
  const palm = extended.filter(Boolean).length >= 3;
  return { gesture: ok ? 'ok' : fist ? 'fist' : palm ? 'palm' : 'other', angle: Math.atan2(landmarks[9].y - wrist.y, landmarks[9].x - wrist.x) };
}
function processHands(now) {
  if (!cameraStream || !handLandmarker) return;
  if (cameraVideo.readyState >= 2 && now - lastVisionFrame > 110) {
    lastVisionFrame = now;
    try {
      const results = handLandmarker.detectForVideo(cameraVideo, now);
      const hand = results.landmarks?.[0];
      if (hand) {
        const { gesture, angle } = classifyHand(hand);
        targetRotation = angle * -.72;
        if (gesture === 'fist') scatterTree(false);
        if (gesture === 'palm') scatterTree(true);
        if (gesture === 'ok' && (lastGesture !== 'ok' || now - lastGestureAt > 2400)) {
          lastGestureAt = now; sparkleUntil = now + 1900; scatterTree(true, 1900); showToast('A little extra Christmas magic, Ellie ✦');
        }
        if (gesture !== lastGesture) {
          lastGesture = gesture;
          cameraStatus.textContent = gesture === 'fist' ? 'A little fist: gather the stars.' : gesture === 'palm' ? 'Open palm: let the stars wander.' : gesture === 'ok' ? 'A little sparkle, just for you.' : 'Your hand is guiding the tree.';
        }
      } else {
        lastGesture = '';
        cameraStatus.textContent = 'Show one hand to guide the stars. Close to gather, open to scatter.';
      }
    } catch { cameraStatus.textContent = 'Hand tracking paused. You can still turn the tree with a drag.'; }
  }
  visionRaf = requestAnimationFrame(processHands);
}
cameraButton.addEventListener('click', async () => {
  if (cameraStream) { stopCamera(); return; }
  if (!navigator.mediaDevices?.getUserMedia) { cameraStatus.textContent = 'Camera gestures are not available here. Drag the tree or use the star button instead.'; return; }
  cameraStatus.textContent = 'Camera stays on this device. Waiting for permission…';
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play();
    cameraStatus.textContent = 'Loading hand gestures on this device…';
    const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/+esm');
    const fileset = await vision.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm');
    handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 });
    cameraButton.querySelector('span:last-child').textContent = 'Turn gestures off';
    cameraButton.setAttribute('aria-label', 'Turn gestures off');
    cameraStatus.textContent = 'Close your hand to gather, open your palm to scatter, and make OK for a little sparkle.';
    requestAnimationFrame(processHands);
  } catch (error) {
    stopCamera();
    cameraStatus.textContent = error?.name === 'NotAllowedError' ? 'No worries. Camera gestures are off; dragging and the star button still work.' : 'Camera gestures are unavailable right now. Drag the tree or use the star button instead.';
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden && cameraStream) stopCamera(); });
addEventListener('pagehide', () => { if (cameraStream) stopCamera(); });

const backdrop = $('letter-backdrop');
const closeLetter = $('letter-close');
let lastFocus = null;
function openLetter() {
  lastFocus = document.activeElement;
  backdrop.hidden = false;
  requestAnimationFrame(() => { backdrop.classList.add('show'); closeLetter.focus(); });
}
function hideLetter() {
  backdrop.classList.remove('show');
  window.setTimeout(() => { backdrop.hidden = true; lastFocus?.focus(); }, reducedMotion ? 0 : 420);
}
$('letter-open').addEventListener('click', openLetter);
closeLetter.addEventListener('click', hideLetter);
backdrop.addEventListener('click', (event) => { if (event.target === backdrop) hideLetter(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !backdrop.hidden) hideLetter(); });

let toastTimer;
function showToast(message) {
  const toast = $('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
