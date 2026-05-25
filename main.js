/**
 * YGM Isolate Immersive 3D Website
 * Core Logic & 3D WebGL Engine (Photo-Flight Version)
 */

document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initMobileMenu();
  initMenuFilters();
  initBookingForm();
  
  // Initialize Three.js and Audio
  initThreeJS();
  initAudioSynthesizer();
});

/* =========================================================================
   1. CUSTOM CURSOR
   ========================================================================= */
function initCursor() {
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');
  
  if (!dot || !ring) return;

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;
  
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;
  });
  
  function updateRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    
    requestAnimationFrame(updateRing);
  }
  updateRing();
  
  const interactiveElements = document.querySelectorAll('a, button, select, input, textarea, .filter-btn, #isolate-mode-toggle');
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('hovering');
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('hovering');
    });
  });
}

/* =========================================================================
   2. MOBILE NAVIGATION MENU
   ========================================================================= */
function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('nav-menu');
  const links = document.querySelectorAll('.nav-item');
  
  if (!toggle || !nav) return;
  
  toggle.addEventListener('click', () => {
    nav.classList.toggle('active');
    toggle.classList.toggle('active');
  });
  
  links.forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('active');
      toggle.classList.remove('active');
    });
  });
}

/* =========================================================================
   3. MENU CATEGORY FILTERS
   ========================================================================= */
function initMenuFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.menu-card');
  
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filter = btn.getAttribute('data-filter');
      
      cards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.classList.remove('hidden');
          gsap.fromTo(card, { opacity: 0, y: 15 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' });
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* =========================================================================
   4. PROCEDURAL SOUNDSCAPE SYNTHESIZER (Web Audio API)
   ========================================================================= */
let audioCtx = null;
let soundEnabled = false;
let synthTimer = null;
let mainLFO = null;
let mainOsc = null;
let droneGain = null;

function initAudioSynthesizer() {
  const toggleBtn = document.getElementById('audio-toggle');
  const waves = document.getElementById('audio-waves');
  const status = document.getElementById('audio-status');
  
  if (!toggleBtn) return;
  
  toggleBtn.addEventListener('click', () => {
    if (!audioCtx) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
      } catch (e) {
        console.error('Web Audio API not supported', e);
        return;
      }
    }
    
    soundEnabled = !soundEnabled;
    
    if (soundEnabled) {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      startLoungeSynth();
      waves.classList.add('playing');
      status.innerText = 'SOUND: ON';
    } else {
      stopLoungeSynth();
      waves.classList.remove('playing');
      status.innerText = 'SOUND: OFF';
    }
  });
}

function startLoungeSynth() {
  if (!audioCtx) return;
  
  mainOsc = audioCtx.createOscillator();
  const secondaryOsc = audioCtx.createOscillator();
  droneGain = audioCtx.createGain();
  const lowPassFilter = audioCtx.createBiquadFilter();
  
  mainOsc.type = 'triangle';
  mainOsc.frequency.setValueAtTime(65.41, audioCtx.currentTime); // C2 note
  
  secondaryOsc.type = 'sine';
  secondaryOsc.frequency.setValueAtTime(98.00, audioCtx.currentTime); // G2 fifth
  
  lowPassFilter.type = 'lowpass';
  lowPassFilter.frequency.setValueAtTime(150, audioCtx.currentTime);
  
  mainLFO = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  mainLFO.frequency.setValueAtTime(0.08, audioCtx.currentTime); // ultra slow breath
  lfoGain.gain.setValueAtTime(0.12, audioCtx.currentTime);
  
  mainLFO.connect(lfoGain);
  lfoGain.connect(droneGain.gain);
  
  mainOsc.connect(lowPassFilter);
  secondaryOsc.connect(lowPassFilter);
  lowPassFilter.connect(droneGain);
  droneGain.connect(audioCtx.destination);
  
  droneGain.gain.setValueAtTime(0.20, audioCtx.currentTime);
  
  mainOsc.start();
  secondaryOsc.start();
  mainLFO.start();
  
  // Pentatonic scale (C, D, E, G, A)
  const scale = [130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63];
  
  function triggerTwinkle() {
    if (!soundEnabled || !audioCtx) return;
    
    const noteFreq = scale[Math.floor(Math.random() * scale.length)];
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    const delay = audioCtx.createDelay();
    const feedback = audioCtx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(noteFreq, audioCtx.currentTime);
    
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(700, audioCtx.currentTime);
    
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, audioCtx.currentTime + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 3.0);
    
    delay.delayTime.setValueAtTime(0.5, audioCtx.currentTime);
    feedback.gain.setValueAtTime(0.25, audioCtx.currentTime);
    
    osc.connect(filter);
    filter.connect(gain);
    
    gain.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    feedback.connect(audioCtx.destination);
    
    gain.connect(audioCtx.destination);
    
    osc.start();
    osc.stop(audioCtx.currentTime + 3.5);
    
    const nextTwinkleTime = 2500 + Math.random() * 2500;
    synthTimer = setTimeout(triggerTwinkle, nextTwinkleTime);
  }
  
  triggerTwinkle();
}

function stopLoungeSynth() {
  if (mainOsc) {
    try {
      mainOsc.stop();
      mainLFO.stop();
    } catch(e){}
    mainOsc = null;
    mainLFO = null;
  }
  if (synthTimer) {
    clearTimeout(synthTimer);
    synthTimer = null;
  }
}

/* =========================================================================
   5. THREE.JS 3D SCENE & ENGINE (Real Photo scrubbing)
   ========================================================================= */
let scene, camera, renderer;
let particleSystem;
let photoPlanes = []; // array to hold our 3D photo slides
let scrollProgress = 0;
let isMobile = false;

// Light systems
let redNeonLight, cyanNeonLight, goldInteriorLight;

const cameraConfig = {
  x: 0, y: 0, z: 4.5,     // Scroll Z flies through the photos
  tx: 0, ty: 0, tz: -1,   // LookAt target
  ambientIntensity: 0.35
};

// Parallax offsets
let mouseX = 0, mouseY = 0;
let targetMouseX = 0, targetMouseY = 0;

// Isolate Mode
let isIsolateMode = false;
let isolateRotationX = 0;
let isolateRotationY = 0;
let targetIsolateRotationX = 0;
let targetIsolateRotationY = 0;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };

function initThreeJS() {
  const container = document.getElementById('webgl-container');
  if (!container) return;
  
  isMobile = window.innerWidth <= 768;
  
  scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x070606, 0.05);
  
  camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  
  container.appendChild(renderer.domElement);
  
  // Lighting setup
  const ambientLight = new THREE.AmbientLight(0xffedd5, cameraConfig.ambientIntensity);
  scene.add(ambientLight);
  
  // Neon lights representing the red neon "ISOLATE" sign and cyan "YGM" badge
  redNeonLight = new THREE.PointLight(0xff2e2e, 4, 15, 1.2);
  redNeonLight.position.set(-3, 1, -2);
  scene.add(redNeonLight);
  
  cyanNeonLight = new THREE.PointLight(0x00d8ff, 3, 10, 1.5);
  cyanNeonLight.position.set(-3.5, 1.5, 0.5);
  scene.add(cyanNeonLight);
  
  // Warm golden interior light representing cabin lanterns
  goldInteriorLight = new THREE.PointLight(0xe5c185, 3.5, 18, 1);
  goldInteriorLight.position.set(2, -1, -25);
  scene.add(goldInteriorLight);
  
  // Build cinematic photo slides
  buildPhotoPlanes();
  
  // Build ambient embers
  buildParticles();
  
  // Setup GSAP scroll trigger
  setupScrollAnimations();
  
  // Event listeners
  window.addEventListener('resize', onWindowResize);
  
  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth) - 0.5;
    targetMouseY = (e.clientY / window.innerHeight) - 0.5;
  });
  
  animate();
  initIsolateMode();
}

/* --- Build Photo Planes --- */
function buildPhotoPlanes() {
  const loader = new THREE.TextureLoader();
  
  // Restaurant screenshot paths
  const images = [
    { path: 'assets/entrance.png', z: 0, glowColor: 0xff2e2e },           // Section 1: Hero
    { path: 'assets/cafe_zone.png', z: -10, glowColor: 0x00d8ff },         // Section 2: Concept
    { path: 'assets/birthday_table.png', z: -20, glowColor: 0xe5c185 },    // Section 3: Menu
    { path: 'assets/cabin_anniversary.png', z: -30, glowColor: 0xe5c185 }, // Section 4: Cabins
    { path: 'assets/cabin_birthday.png', z: -40, glowColor: 0xff2e2e }     // Section 5: Bakery
  ];
  
  // Uniform widescreen size for landscape photos
  const width = isMobile ? 4.0 : 5.33;
  const height = isMobile ? 2.5 : 3.0;
  
  images.forEach((imgData, index) => {
    const slideGroup = new THREE.Group();
    slideGroup.position.set(0, 0, imgData.z);
    
    // 1. Photo texture Plane
    const geometry = new THREE.PlaneGeometry(width, height);
    
    // Load texture with basic fallback if loading fails
    const texture = loader.load(
      imgData.path,
      undefined,
      undefined,
      (err) => {
        console.warn(`Could not load image: ${imgData.path}. Using color placeholder.`);
      }
    );
    
    // Semi-reflective glass plate material hosting the photo
    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.15,
      metalness: 0.2,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.0 // starts hidden, faded in in animation loop
    });
    
    const planeMesh = new THREE.Mesh(geometry, material);
    slideGroup.add(planeMesh);
    
    // 2. Elegant glowing glass frame behind the photo (backlit effect)
    const frameGeo = new THREE.PlaneGeometry(width + 0.12, height + 0.12);
    const frameMat = new THREE.MeshBasicMaterial({
      color: imgData.glowColor,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.z = -0.02; // slightly behind the image plane
    slideGroup.add(frameMesh);
    
    scene.add(slideGroup);
    
    // Save metadata references for render loop opacity/Z animation
    photoPlanes.push({
      group: slideGroup,
      photoMesh: planeMesh,
      frameMesh: frameMesh,
      zPos: imgData.z,
      glowColor: imgData.glowColor
    });
  });
}

// Embers drifting in between slides
function buildParticles() {
  const particleCount = isMobile ? 60 : 180;
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  
  for (let i = 0; i < particleCount * 3; i += 3) {
    positions[i] = (Math.random() - 0.5) * 8;       // X
    positions[i + 1] = (Math.random() - 0.5) * 4;   // Y
    positions[i + 2] = -Math.random() * 45;         // Z (Scattered all along Z flight path)
  }
  
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
  grad.addColorStop(0, 'rgba(255, 100, 100, 1)');
  grad.addColorStop(0.5, 'rgba(255, 200, 100, 0.5)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 16, 16);
  
  const texture = new THREE.CanvasTexture(canvas);
  
  const material = new THREE.PointsMaterial({
    size: 0.12,
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  
  particleSystem = new THREE.Points(geometry, material);
  scene.add(particleSystem);
}

/* =========================================================================
   6. SCROLL-TIED CAMERA FLIGHT PATH
   ========================================================================= */
function setupScrollAnimations() {
  if (isMobile) {
    // Mobile Z-axis flight
    gsap.to(cameraConfig, {
      z: -42.0,
      scrollTrigger: {
        trigger: 'main',
        start: 'top top',
        end: 'bottom bottom',
        scrub: 1.0
      }
    });
    return;
  }
  
  // GSAP scroll trigger timeline
  const flightTl = gsap.timeline({
    scrollTrigger: {
      trigger: 'main',
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1.2, // smooth scroll inertia
      onUpdate: (self) => {
        scrollProgress = self.progress;
      }
    }
  });
  
  // Z-axis flight positions mapped to section checkpoints:
  // Z=4.5 (Hero) -> Z=-5.5 (Concept) -> Z=-15.5 (Menu) -> Z=-25.5 (Cabins) -> Z=-35.5 (Bakery) -> Z=-43.5 (Booking)
  flightTl
    .to(cameraConfig, {
      z: -5.5, // Slide 1 (entrance) passes camera
      duration: 1,
      ease: 'power1.inOut'
    })
    .to(cameraConfig, {
      z: -15.5, // Slide 2 (cafe zone) passes camera
      duration: 1,
      ease: 'power1.inOut'
    })
    .to(cameraConfig, {
      z: -25.5, // Slide 3 (birthday table) passes camera
      duration: 1,
      ease: 'power1.inOut'
    })
    .to(cameraConfig, {
      z: -35.5, // Slide 4 (anniversary cabin) passes camera
      duration: 1,
      ease: 'power1.inOut'
    })
    .to(cameraConfig, {
      z: -43.5, // Slide 5 (birthday cabin) details
      duration: 1,
      ease: 'power1.inOut'
    });
}

/* =========================================================================
   7. ANIMATION LOOP
   ========================================================================= */
let clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  
  const elapsedTime = clock.getElapsedTime();
  
  // 1. Neon Flicker Effects
  if (redNeonLight) {
    const flicker = Math.sin(elapsedTime * 8) * 0.12 + Math.cos(elapsedTime * 20) * 0.08;
    redNeonLight.intensity = 4.0 + flicker * 2.0;
  }
  if (cyanNeonLight) {
    const flicker = Math.sin(elapsedTime * 12) * 0.1 + Math.cos(elapsedTime * 14) * 0.05;
    cyanNeonLight.intensity = 3.0 + flicker * 1.5;
  }
  if (goldInteriorLight) {
    const breath = Math.sin(elapsedTime * 1.2) * 0.3; // soft breathing gold light
    goldInteriorLight.intensity = 3.5 + breath;
  }
  
  // 2. Upward floating particles movement
  if (particleSystem) {
    const positions = particleSystem.geometry.attributes.position.array;
    const count = positions.length;
    
    for (let i = 1; i < count; i += 3) {
      // Float up on Y
      positions[i] += 0.0025;
      // Drift wave on X
      positions[i - 1] += Math.sin(elapsedTime * 0.5 + i) * 0.0008;
      
      // Wrap particles if they float too high
      if (positions[i] > 3) {
        positions[i] = -3;
      }
    }
    particleSystem.geometry.attributes.position.needsUpdate = true;
  }
  
  // 3. Camera Position Setup
  if (isIsolateMode) {
    // --- ISOLATE MODE Orbit Camera ---
    isolateRotationX += (targetIsolateRotationX - isolateRotationX) * 0.08;
    isolateRotationY += (targetIsolateRotationY - isolateRotationY) * 0.08;
    
    const dragDistance = isMobile ? 4.8 : 3.8;
    // Rotate around active Z checkpoint
    const targetZ = -20; // center rotation on the gourmet birthday table
    
    camera.position.x = Math.sin(isolateRotationX) * Math.cos(isolateRotationY) * dragDistance;
    camera.position.y = Math.sin(isolateRotationY) * dragDistance;
    camera.position.z = targetZ + Math.cos(isolateRotationX) * Math.cos(isolateRotationY) * dragDistance;
    
    camera.lookAt(0, 0, targetZ);
    
  } else {
    // --- STANDARD Scroll Camera + Parallax ---
    mouseX += (targetMouseX - mouseX) * 0.08;
    mouseY += (targetMouseY - mouseY) * 0.08;
    
    const parallaxX = mouseX * 1.2;
    const parallaxY = -mouseY * 0.8;
    
    camera.position.x = cameraConfig.x + parallaxX;
    camera.position.y = cameraConfig.y + parallaxY;
    camera.position.z = cameraConfig.z;
    
    camera.lookAt(cameraConfig.tx + parallaxX * 0.3, cameraConfig.ty + parallaxY * 0.3, cameraConfig.z - 3.5);
  }
  
  // 4. Photo planes 3D depth and opacity fade logic
  photoPlanes.forEach((slide) => {
    // Slide parallax tilt response to mouse
    if (!isIsolateMode) {
      slide.group.rotation.y = mouseX * 0.15;
      slide.group.rotation.x = -mouseY * 0.08;
    } else {
      slide.group.rotation.y = 0;
      slide.group.rotation.x = 0;
    }
    
    // Cinematic Z-flight fade:
    // Calculate distance from slide to camera
    const distZ = camera.position.z - slide.zPos;
    
    let opacity = 0.0;
    let frameOpacity = 0.0;
    
    if (distZ > 0) {
      // Plane is in front of camera
      if (distZ < 1.2) {
        // Camera is extremely close - fade out so we fly through the frame smoothly
        opacity = (distZ - 0.2) / 1.0;
        frameOpacity = opacity * 0.3;
      } else if (distZ < 10) {
        // Plane is active and fully visible
        opacity = 1.0;
        frameOpacity = 0.4;
      } else if (distZ < 15) {
        // Fades out into distance behind camera
        opacity = (15 - distZ) / 5.0;
        frameOpacity = opacity * 0.4;
      }
    }
    
    // Clamp values
    opacity = Math.max(0.0, Math.min(1.0, opacity));
    frameOpacity = Math.max(0.0, Math.min(0.4, frameOpacity));
    
    // Update plane materials opacity
    slide.photoMesh.material.opacity = opacity;
    slide.frameMesh.material.opacity = frameOpacity;
  });
  
  // 5. Update Ambient Light intensity
  const ambient = scene.children.find(c => c instanceof THREE.AmbientLight);
  if (ambient) {
    ambient.intensity = cameraConfig.ambientIntensity;
  }
  
  renderer.render(scene, camera);
}

function onWindowResize() {
  isMobile = window.innerWidth <= 768;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

/* =========================================================================
   8. AMBIENT ISOLATE MODE
   ========================================================================= */
function initIsolateMode() {
  const toggle = document.getElementById('isolate-mode-toggle');
  const canvasContainer = document.getElementById('webgl-container');
  
  if (!toggle || !canvasContainer) return;
  
  toggle.addEventListener('click', () => {
    isIsolateMode = !isIsolateMode;
    document.body.classList.toggle('isolate-active', isIsolateMode);
    
    if (isIsolateMode) {
      // Smooth lighting change
      gsap.to(cameraConfig, {
        ambientIntensity: 0.1, // dim ambient lights
        duration: 1.0
      });
      
      // Focus point lights on our birthday table layout Z = -20
      gsap.to(goldInteriorLight.position, { z: -20, y: 1.5, x: -1, duration: 1.0 });
      
      // Calculate start drag angles
      const relativeZ = camera.position.z - (-20); // relative Z to the table slide
      const dir = new THREE.Vector3(camera.position.x, camera.position.y, relativeZ);
      const distance = dir.length();
      
      targetIsolateRotationX = Math.atan2(dir.x, dir.z);
      targetIsolateRotationY = Math.asin(dir.y / distance);
      isolateRotationX = targetIsolateRotationX;
      isolateRotationY = targetIsolateRotationY;
      
      canvasContainer.addEventListener('mousedown', onMouseDown);
      canvasContainer.addEventListener('touchstart', onTouchStart, { passive: true });
    } else {
      // Revert lighting
      gsap.to(cameraConfig, {
        ambientIntensity: 0.35,
        duration: 1.0
      });
      
      // Restore gold light position
      gsap.to(goldInteriorLight.position, { z: -25, y: -1, x: 2, duration: 1.0 });
      
      canvasContainer.removeEventListener('mousedown', onMouseDown);
      canvasContainer.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    }
  });
  
  function onMouseDown(e) {
    isDragging = true;
    previousMousePosition = { x: e.clientX, y: e.clientY };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  }
  
  function onMouseMove(e) {
    if (!isDragging) return;
    
    const deltaX = e.clientX - previousMousePosition.x;
    const deltaY = e.clientY - previousMousePosition.y;
    
    targetIsolateRotationX -= deltaX * 0.007;
    targetIsolateRotationY += deltaY * 0.007;
    
    targetIsolateRotationY = Math.max(-0.25, Math.min(Math.PI / 2.3, targetIsolateRotationY));
    
    previousMousePosition = { x: e.clientX, y: e.clientY };
  }
  
  function onMouseUp() {
    isDragging = false;
    window.removeEventListener('mousemove', onMouseMove);
    window.removeEventListener('mouseup', onMouseUp);
  }
  
  function onTouchStart(e) {
    if (e.touches.length === 1) {
      isDragging = true;
      previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('touchend', onTouchEnd);
    }
  }
  
  function onTouchMove(e) {
    if (!isDragging || e.touches.length !== 1) return;
    
    const deltaX = e.touches[0].clientX - previousMousePosition.x;
    const deltaY = e.touches[0].clientY - previousMousePosition.y;
    
    targetIsolateRotationX -= deltaX * 0.008;
    targetIsolateRotationY += deltaY * 0.008;
    
    targetIsolateRotationY = Math.max(-0.25, Math.min(Math.PI / 2.3, targetIsolateRotationY));
    
    previousMousePosition = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    
    if (e.cancelable) e.preventDefault();
  }
  
  function onTouchEnd() {
    isDragging = false;
    window.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('touchend', onTouchEnd);
  }
}

/* =========================================================================
   9. BOOKING FORM HANDLER
   ========================================================================= */
function initBookingForm() {
  const form = document.getElementById('booking-form');
  const notification = document.getElementById('form-success');
  const submitBtnText = document.getElementById('btn-submit-text');
  
  if (!form || !notification) return;
  
  const dateInput = document.getElementById('date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    dateInput.value = today;
  }
  
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    if (submitBtnText) {
      submitBtnText.disabled = true;
      submitBtnText.innerText = 'Registering Seclusion...';
    }
    
    setTimeout(() => {
      notification.style.display = 'block';
      form.reset();
      
      if (submitBtnText) {
        submitBtnText.disabled = false;
        submitBtnText.innerText = 'Request Booking';
      }
      
      notification.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      setTimeout(() => {
        gsap.to(notification, {
          opacity: 0,
          y: -10,
          duration: 0.5,
          onComplete: () => {
            notification.style.display = 'none';
            notification.style.opacity = '1';
            notification.style.transform = 'translateY(0)';
          }
        });
      }, 8000);
      
    }, 1500);
  });
}
