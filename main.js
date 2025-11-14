const statusEl = document.getElementById('status');
function report(err) {
  console.error(err);
  if (statusEl) statusEl.textContent = (err && err.message) ? err.message : 'Error (see console)';
}



(async function main() {
  try {
  // Using esm.sh to load Three.js modules
  const THREE = await import('https://esm.sh/three@0.169.0');
  const { OrbitControls } = await import('https://esm.sh/three@0.169.0/examples/jsm/controls/OrbitControls.js');
  const { FontLoader } = await import('https://esm.sh/three@0.169.0/examples/jsm/loaders/FontLoader.js');
  const { TextGeometry } = await import('https://esm.sh/three@0.169.0/examples/jsm/geometries/TextGeometry.js');

  const container = document.getElementById('app');

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    if (statusEl) {
      statusEl.textContent = '💕 Nicaaaa 💕';
      statusEl.style.color = '#ec4899';
    }

  // UI toggles
    const toggleSoundEl = document.getElementById('toggle-sound');
    const togglePoolEl = document.getElementById('toggle-pool');
    const toggleRayEl = document.getElementById('toggle-ray');
    const popAudioEl = document.getElementById('pop-audio');
    let enableSound = toggleSoundEl ? toggleSoundEl.checked : true;
    let enablePooling = togglePoolEl ? togglePoolEl.checked : true;
    let showDebugRay = toggleRayEl ? toggleRayEl.checked : false;
    if (toggleSoundEl) toggleSoundEl.addEventListener('change', (e) => enableSound = e.target.checked);
    if (togglePoolEl) togglePoolEl.addEventListener('change', (e) => enablePooling = e.target.checked);
    if (toggleRayEl) toggleRayEl.addEventListener('change', (e) => showDebugRay = e.target.checked);

    // Scene & Camera - Romantic atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a0f1f); // Deep romantic purple
  scene.fog = new THREE.FogExp2(0x1a0f1f, 0.06);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(3, 2.5, 4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    // Auto-rotate so the scene is visible from all angles while still interactive
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;

    // Romantic lighting - warm and soft (tuned for full-angle visibility)
    scene.add(new THREE.AmbientLight(0xffc0cb, 0.55)); // Soft pink ambient
    const dirLight = new THREE.DirectionalLight(0xffe4e1, 0.8);
    dirLight.position.set(4, 6, 3);
    scene.add(dirLight);
    // Hemisphere light provides balanced top/bottom illumination
    const hemi = new THREE.HemisphereLight(0xffeaff, 0x0a0510, 0.35);
    scene.add(hemi);

    // Add point lights for romantic glow
    const pointLight1 = new THREE.PointLight(0xff69b4, 0.8, 20);
    pointLight1.position.set(3, 2, 2);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xff1493, 0.6, 20);
    pointLight2.position.set(-3, 2, -2);
    scene.add(pointLight2);

    // Create heart shape geometry
    function createHeartGeometry() {
      const shape = new THREE.Shape();
      const x = 0, y = 0;
      shape.moveTo(x + 5, y + 5);
      shape.bezierCurveTo(x + 5, y + 5, x + 4, y, x, y);
      shape.bezierCurveTo(x - 6, y, x - 6, y + 7, x - 6, y + 7);
      shape.bezierCurveTo(x - 6, y + 11, x - 3, y + 15.4, x + 5, y + 19);
      shape.bezierCurveTo(x + 12, y + 15.4, x + 16, y + 11, x + 16, y + 7);
      shape.bezierCurveTo(x + 16, y + 7, x + 16, y, x + 10, y);
      shape.bezierCurveTo(x + 7, y, x + 5, y + 5, x + 5, y + 5);
      
      const geometry = new THREE.ShapeGeometry(shape);
      geometry.center();
      geometry.scale(0.08, 0.08, 0.08);
      return geometry;
    }

    // Material with romantic shader
    const material = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        colorA: { value: new THREE.Color(0xff69b4) }, // Hot pink
        colorB: { value: new THREE.Color(0xff1493) }  // Deep pink
      },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vPosition = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec3 colorA;
        uniform vec3 colorB;
        varying vec3 vNormal;
        varying vec3 vPosition;
        
        void main() {
          float pulse = sin(time * 1.5) * 0.5 + 0.5;
          float glow = sin(time * 2.0 + length(vPosition)) * 0.3 + 0.7;
          vec3 color = mix(colorA, colorB, pulse);
          gl_FragColor = vec4(color * glow, 0.9);
        }
      `
    });

  // Create main heart
  const heartGeometry = createHeartGeometry();
  // ensure shader material is rendered double-sided so the shape reads from any angle
  material.side = THREE.DoubleSide;
  const heart = new THREE.Mesh(heartGeometry, material);
    heart.scale.set(2, 2, 2);
    scene.add(heart);

    // Store textMesh for click interaction
    let textMesh = null;

    // Add a 3D text in the middle: "Nica"
    const fontLoader = new FontLoader();
    fontLoader.load('https://threejs.org/examples/fonts/helvetiker_regular.typeface.json', (font) => {
      const textGeo = new TextGeometry('Nica', {
        font: font,
        size: 0.6,
        depth: 0.08,
        curveSegments: 12,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02
      });
      textGeo.center();
  const textMat = new THREE.MeshStandardMaterial({ color: 0xffe1f6, emissive: 0x5b1049, metalness: 0.2, roughness: 0.4, side: THREE.DoubleSide });
      textMesh = new THREE.Mesh(textGeo, textMat);
      textMesh.position.set(0, 0.0, 0.9); // place slightly in front of the heart
      textMesh.scale.set(1.0, 1.0, 1.0);
      scene.add(textMesh);

      // subtle pulsing for the text
      textMesh.userData.pulse = Math.random() * Math.PI * 2;
      textMesh.userData.clickAnimationTime = 0;
      textMesh.userData.clickAnimationDuration = 0.6; // animation duration in seconds
    });

    // Create floating hearts around the main heart (we'll spawn and respawn)
    const floatingHearts = [];
    const TARGET_FLOATING = 5;

    function spawnFloatingHeart() {
      const floatHeart = new THREE.Mesh(heartGeometry, material.clone());
      floatHeart.position.set(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 6
      );
      floatHeart.scale.set(0.8, 0.8, 0.8);
      floatHeart.userData.offset = Math.random() * Math.PI * 2;
      scene.add(floatHeart);
      floatingHearts.push(floatHeart);
      return floatHeart;
    }

    // initial spawn
    for (let i = 0; i < TARGET_FLOATING; i++) spawnFloatingHeart();

  // (colliders will be added after helper collider system is initialized below)

    // Small heart particle texture cache keyed by color; create tinted heart textures on demand
    const smallHeartTextureCache = new Map();
    function makeSmallHeartTextureHex(hex, size = 64) {
      const key = `${hex}:${size}`;
      if (smallHeartTextureCache.has(key)) return smallHeartTextureCache.get(key);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = hex;
      ctx.shadowColor = hex;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(size * 0.5, size * 0.8);
      ctx.bezierCurveTo(size * 0.15, size * 0.6, size * 0.05, size * 0.35, size * 0.25, size * 0.2);
      ctx.bezierCurveTo(size * 0.4, size * 0.05, size * 0.6, size * 0.05, size * 0.75, size * 0.2);
      ctx.bezierCurveTo(size * 0.95, size * 0.35, size * 0.85, size * 0.6, size * 0.5, size * 0.8);
      ctx.closePath();
      ctx.fill();
      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      smallHeartTextureCache.set(key, tex);
      return tex;
    }

    // Create a group for cute sprite decorations so pointer code can safely reference it
    // Populate with a few small sprite hearts scattered around the scene
    const cuteGroup = new THREE.Group();
    scene.add(cuteGroup);
    const TARGET_CUTE = 8; // reduced for performance
    const cuteColors = ['#ff6fa6', '#ffb6d9', '#ffd6e8', '#ff9ab3'];

    function createCuteSprite(hex) {
      const color = hex || cuteColors[Math.floor(Math.random() * cuteColors.length)];
      const tex = makeSmallHeartTextureHex(color, 64);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.position.set((Math.random() - 0.5) * 10, (Math.random() - 0.2) * 4, (Math.random() - 0.5) * 8);
      sp.scale.setScalar(0.24 + Math.random() * 0.24);
      sp.userData.floatOffset = Math.random() * Math.PI * 2; // random phase for floating
      cuteGroup.add(sp);
      // collider will be attached after helper colliders are defined below
      return sp;
    }

    // initial cute sprites
    for (let i = 0; i < TARGET_CUTE; i++) createCuteSprite();

    // Create invisible helper colliders for sprites and floating hearts to increase the click target area
    const helperColliders = new THREE.Group();
    helperColliders.visible = false; // don't render
    scene.add(helperColliders);
    // Reuse geometry/material for all colliders to reduce memory churn
    const baseColliderGeom = new THREE.SphereGeometry(1, 8, 6);
    const baseColliderMat = new THREE.MeshBasicMaterial({ visible: false });
    function addColliderForObject(obj, radius = 0.18) {
      // use shared geometry and set scale to represent the real radius
      const collider = new THREE.Mesh(baseColliderGeom, baseColliderMat);
      collider.scale.setScalar(radius);
      collider.position.copy(obj.position);
      collider.userData.target = obj; // link back to original
      collider.userData.baseRadius = radius;
      helperColliders.add(collider);
      return collider;
    }
  // attach colliders for cuteGroup sprites (enlarged for easier clicking)
  cuteGroup.children.forEach(sp => addColliderForObject(sp, Math.max(0.28, sp.scale.x * 0.9)));
  // Now add colliders for floating hearts (they were created above)
  floatingHearts.forEach(h => addColliderForObject(h, 0.36));

    // Explosion particle storage
    const heartParticles = [];

    // Particle pool for reuse
    const particlePool = [];
    function getPooledParticle() {
      if (!enablePooling) return null;
      return particlePool.pop() || null;
    }
    function returnPooledParticle(p) {
      if (!enablePooling) return;
      particlePool.push(p);
    }

    // Setup simple audio playback (WebAudio) — will fallback to <audio> element if not available
    let audioCtx = null;
    try {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      audioCtx = null;
    }

    // helper to play a small pop sound (prefer WebAudio, fallback to <audio> element)
    function playPopSound() {
      if (!enableSound) return;
      try {
        if (audioCtx && audioCtx.state !== 'suspended') {
          const now = audioCtx.currentTime;
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(700 + Math.random() * 300, now);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.exponentialRampToValueAtTime(0.18, now + 0.005);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
          o.connect(g); g.connect(audioCtx.destination);
          o.start(now);
          o.stop(now + 0.22);
          return;
        }
      } catch (err) {
        // fall through to element
      }
      // fallback to short audio element playback
      if (popAudioEl) {
        try { popAudioEl.currentTime = 0; popAudioEl.play().catch(() => {}); } catch (e) {}
      }
    }

    // Spawn many small heart sprites at position (THREE.Vector3)
    // source: optional object to mimic appearance from (Sprite or Mesh)
    function spawnHeartExplosion(pos, count = 18, source = null) { // reduced count for performance
      // play pop sound with helper fallback
      if (enableSound) playPopSound();

      let baseTex = null;
      if (source && source.isSprite && source.material && source.material.map) {
        baseTex = source.material.map;
      }
      for (let i = 0; i < count; i++) {
        let sp;
        const pooled = getPooledParticle();
        if (pooled) {
          sp = pooled.mesh;
          sp.material = pooled.mat;
          sp.visible = true;
        } else {
          let mat;
          if (baseTex) {
            mat = new THREE.SpriteMaterial({ map: baseTex, transparent: true, depthWrite: false });
          } else {
            // derive color from source mesh if provided
            let hex = '#ff6fa8';
            if (source && source.isMesh && source.material) {
              if (source.material.uniforms && source.material.uniforms.colorA && source.material.uniforms.colorA.value) {
                hex = `#${source.material.uniforms.colorA.value.getHexString()}`;
              } else if (source.material.color) {
                hex = `#${source.material.color.getHexString()}`;
              }
            }
            const tex = makeSmallHeartTextureHex(hex, 64);
            mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
          }
          sp = new THREE.Sprite(mat);
          scene.add(sp);
        }

        sp.position.copy(pos);
        const speed = 1.2 + Math.random() * 1.6;
        const dir = new THREE.Vector3((Math.random() - 0.5), (Math.random() * 0.9) + 0.2, (Math.random() - 0.5)).normalize();
        const velocity = dir.multiplyScalar(speed);
        sp.scale.setScalar(0.08 + Math.random() * 0.12);
        heartParticles.push({ mesh: sp, vel: velocity, life: 1.0, maxLife: 1.0, pooled: !!pooled, mat: sp.material });
      }
    }

    // Wire the Test pop button now that spawnHeartExplosion and pools/textures exist
    const testPopBtn = document.getElementById('test-pop');
    if (testPopBtn) testPopBtn.addEventListener('click', () => {
      const center = new THREE.Vector3(0, 0, 0.5);
      spawnHeartExplosion(center, 24, null); // reduced for performance
    });

  // Raycaster and pointer (declare early to avoid TDZ when event handlers reference them)
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(0, 0);

  // Click handler to explode hearts — attach to renderer canvas and use canvas bounds for coords
  renderer.domElement.addEventListener('pointerdown', (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const nx = (x / rect.width) * 2 - 1;
      const ny = - (y / rect.height) * 2 + 1;
      const p = new THREE.Vector2(nx, ny);
      raycaster.setFromCamera(p, camera);

  // include sprite hearts and invisible helper colliders for a larger hit area
  const spriteCandidates = cuteGroup ? cuteGroup.children.slice() : [];
  const colliderCandidates = helperColliders ? helperColliders.children.slice() : [];
  const candidates = [...floatingHearts, heart, ...spriteCandidates, ...colliderCandidates];
  if (textMesh) candidates.push(textMesh); // include textMesh in raycast
      const hits = raycaster.intersectObjects(candidates, true);

      // debug feedback
      if (statusEl) {
        statusEl.textContent = hits.length ? 'pop!' : 'miss';
        setTimeout(() => { if (statusEl) statusEl.textContent = '💕 Nicaaaa 💕'; }, 300);
      }
      // console.log to help debugging in browser
      console.log('pointerdown hits:', hits.length, hits);

      if (hits.length > 0) {
        const hit = hits[0];
        let obj = hit.object;
        // If we hit a helper collider, map back to the original object
        if (obj && obj.userData && obj.userData.target) {
          obj = obj.userData.target;
        }
        // Check if we clicked the text mesh "Nica"
        if (obj === textMesh && textMesh) {
          textMesh.userData.clickAnimationTime = 0; // start animation
          playPopSound(); // play pop sound for Nica click
          if (statusEl) {
            statusEl.textContent = '✨ Nica! ✨';
            setTimeout(() => { if (statusEl) statusEl.textContent = '💕 Nicaaaa 💕'; }, 500);
          }
          return; // don't treat textMesh as a clickable object for explosions
        }
        // Debug ray: draw a line from camera to hit point and a debug sphere at the hit
        if (showDebugRay) {
          const geom = new THREE.BufferGeometry().setFromPoints([camera.position.clone(), hit.point.clone()]);
          const mat = new THREE.LineBasicMaterial({ color: 0xffff66 });
          const line = new THREE.Line(geom, mat);
          scene.add(line);
          const sphereGeo = new THREE.SphereGeometry(0.08, 10, 8);
          const sphereMat = new THREE.MeshBasicMaterial({ color: 0xffdd88, wireframe: true });
          const dbgSphere = new THREE.Mesh(sphereGeo, sphereMat);
          dbgSphere.position.copy(hit.point);
          scene.add(dbgSphere);
          setTimeout(() => { scene.remove(line); scene.remove(dbgSphere); geom.dispose(); mat.dispose(); sphereGeo.dispose(); sphereMat.dispose(); }, 700);
        }
        // spawn explosion at hit point using the clicked object's appearance
        spawnHeartExplosion(hit.point, 40, obj);

        // If clicked a sprite from cuteGroup, remove it and its collider
        if (obj.isSprite) {
          if (cuteGroup && cuteGroup.children.includes(obj)) cuteGroup.remove(obj);
          // remove any collider targeting this sprite
          helperColliders.children.slice().forEach(c => { if (c.userData && c.userData.target === obj) helperColliders.remove(c); });
          scene.remove(obj);
          // respawn a new cute sprite after a delay
          setTimeout(() => { if (cuteGroup.children.length < TARGET_CUTE) createCuteSprite(); }, 1400 + Math.random() * 1200);
        }

        // If clicked a floating mesh heart, remove it
        const idx = floatingHearts.indexOf(obj);
        if (idx !== -1) {
          // remove any collider for this floating heart
          helperColliders.children.slice().forEach(c => { if (c.userData && c.userData.target === obj) helperColliders.remove(c); });
          scene.remove(obj);
          floatingHearts.splice(idx, 1);
          // respawn floating heart after a delay
          setTimeout(() => { if (floatingHearts.length < TARGET_FLOATING) spawnFloatingHeart(); }, 1400 + Math.random() * 1200);
        }

        // If clicked the main heart, temporarily hide it and bring it back after a delay
        if (obj === heart) {
          heart.visible = false;
          setTimeout(() => { heart.visible = true; }, 1800);
        }
      } else {
        // No direct hit — project pointer onto a plane near the heart (z ~ 0)
        const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const intersectPoint = new THREE.Vector3();
        raycaster.ray.intersectPlane(planeZ, intersectPoint);
        if (intersectPoint) {
          console.log('no hit: spawning at projection', intersectPoint);
          spawnHeartExplosion(intersectPoint, 28, null);
          if (statusEl) {
            statusEl.textContent = 'pop (projected)';
            setTimeout(() => { if (statusEl) statusEl.textContent = '💕 Nicaaaa 💕'; }, 350);
          }
        }
      }
    });

    // Add particle field to enrich the scene (reduced count for performance)
    const particlesCount = 150;
    const particlesGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 20;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10 + 0.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({ color: 0xffb6d9, size: 0.06, transparent: true, opacity: 0.9 });
    const particles = new THREE.Points(particlesGeo, particlesMat);
    scene.add(particles);

    // Romantic ground with enhanced emissive glow
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      new THREE.MeshStandardMaterial({
        color: 0x2d1b3d,
        roughness: 0.9,
        metalness: 0.0,
        emissive: 0x4a2a5a,
        emissiveIntensity: 0.5, // increased for more glow
        side: THREE.DoubleSide
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -3;
    scene.add(ground);

    // Add a subtle rim/back light for better separation
    const rimLight = new THREE.DirectionalLight(0xffa6d6, 0.25);
    rimLight.position.set(-4, 4, -3);
    scene.add(rimLight);
  // stronger back light for legibility when viewing from behind
  const backLight = new THREE.DirectionalLight(0xffcbd6, 0.45);
  backLight.position.set(0, 3, -6);
  scene.add(backLight);

    // Twinkling Stars: Create 30 sprites for starry background (cheaper than point lights)
    const stars = [];
    const starColors = ['#ffffff', '#e6f3ff', '#d1e7ff', '#b8d4ff']; // soft whites and blues
    for (let i = 0; i < 30; i++) {
      const tex = makeSmallHeartTextureHex(starColors[Math.floor(Math.random() * starColors.length)], 16);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      const star = new THREE.Sprite(mat);
      star.position.set(
        (Math.random() - 0.5) * 40,
        8 + Math.random() * 8, // high y for background
        (Math.random() - 0.5) * 40
      );
      star.scale.setScalar(0.05 + Math.random() * 0.05);
      star.userData.twinklePhase = Math.random() * Math.PI * 2;
      star.userData.twinkleSpeed = 0.5 + Math.random() * 0.5;
      scene.add(star);
      stars.push(star);
    }

    // Resize
    function onResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', onResize);

  // Pointer interaction: mouse-driven tilt, light follow, and subtle parallax

  function onPointerMove(e) {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = - (e.clientY / window.innerHeight) * 2 + 1;

      // Make main heart tilt toward cursor
      const tiltX = THREE.MathUtils.lerp(heart.rotation.x, pointer.y * 0.6, 0.08);
      const tiltY = THREE.MathUtils.lerp(heart.rotation.y, pointer.x * 0.9, 0.08);
      heart.rotation.x = tiltX;
      heart.rotation.y = tiltY;

      // Move point lights toward cursor projection
      raycaster.setFromCamera(pointer, camera);
      const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.5);
      const intersectPoint = new THREE.Vector3();
      raycaster.ray.intersectPlane(planeZ, intersectPoint);
      pointLight1.position.lerp(intersectPoint.clone().add(new THREE.Vector3(2.2, 1.2, 0.5)), 0.12);
      pointLight2.position.lerp(intersectPoint.clone().add(new THREE.Vector3(-2.2, 1.0, -0.5)), 0.12);

      // Slight parallax for particles
      particles.position.x = pointer.x * 1.2;
      particles.position.y = pointer.y * 0.8;

      // Hover detection for particles and text
      const hoverTargets = [...helperColliders.children];
      if (textMesh) hoverTargets.push(textMesh);
      const hoverHits = raycaster.intersectObjects(hoverTargets, true);
      // Reset all hover states
      helperColliders.children.forEach(c => { if (c.userData) c.userData.isHovered = false; });
      if (textMesh && textMesh.userData) textMesh.userData.isHovered = false;
      // Set hover for hit objects
      hoverHits.forEach(hit => {
        const obj = hit.object;
        if (obj.userData) obj.userData.isHovered = true;
      });
    }
    window.addEventListener('pointermove', onPointerMove);

    // Animate with delta-time
    let lastTime = performance.now();
    renderer.setAnimationLoop(() => {
      const now = performance.now();
      const deltaMs = Math.min(50, now - lastTime); // clamp to avoid big jumps
      const delta = deltaMs * 0.001;
      lastTime = now;
      const elapsed = now * 0.001;
      material.uniforms.time.value = elapsed;

      // Rotate main heart slowly on its Z axis for life
      heart.rotation.z += 0.004;
      heart.position.y = Math.sin(elapsed * 0.8) * 0.3;

      // Animate floating hearts
      floatingHearts.forEach((floatHeart, i) => {
        floatHeart.rotation.z += 0.003 + i * 0.0005;
        floatHeart.position.y += Math.sin(elapsed * 0.6 + floatHeart.userData.offset) * 0.01;
        floatHeart.position.x += Math.cos(elapsed * 0.4 + floatHeart.userData.offset) * 0.005;

        // Spawn particle trails for floating hearts (reduced frequency for performance)
        if (Math.random() < 0.02) { // 2% chance per frame to spawn trail
          let trailSp;
          const pooled = getPooledParticle();
          if (pooled) {
            trailSp = pooled.mesh;
            trailSp.material = pooled.mat;
            trailSp.visible = true;
          } else {
            const tex = makeSmallHeartTextureHex('#ff6fa8', 32);
            const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
            trailSp = new THREE.Sprite(mat);
            scene.add(trailSp);
          }
          trailSp.position.copy(floatHeart.position).add(new THREE.Vector3(
            (Math.random() - 0.5) * 0.05,
            (Math.random() - 0.5) * 0.05,
            (Math.random() - 0.5) * 0.05
          ));
          trailSp.scale.setScalar(0.02);
          heartParticles.push({ mesh: trailSp, vel: new THREE.Vector3(0, 0, 0), life: 0.5, maxLife: 0.5, pooled: !!pooled, mat: trailSp.material });
        }
      });

      // Pulse particles alpha/position subtly
      particles.rotation.y += 0.0008 * (1 + delta);

      // Animate cute sprites with gentle floating
      cuteGroup.children.forEach((sp, i) => {
        sp.position.y += Math.sin(elapsed * 0.5 + sp.userData.floatOffset) * 0.005;
      });

      // Pulse ground emissive glow
      if (ground && ground.material) {
        const pulse = Math.sin(elapsed * 0.8) * 0.1 + 0.9; // subtle pulsing
        ground.material.emissiveIntensity = 0.5 * pulse;
      }

      // Animate twinkling stars
      stars.forEach(star => {
        const twinkle = Math.sin(elapsed * star.userData.twinkleSpeed + star.userData.twinklePhase) * 0.5 + 0.5;
        star.material.opacity = 0.3 + twinkle * 0.7;
      });

      // Update heart explosion particles using delta
      for (let i = heartParticles.length - 1; i >= 0; i--) {
        const p = heartParticles[i];
        // integrate with basic gravity
        p.vel.y -= 3.6 * delta; // gravity scaled
        p.mesh.position.addScaledVector(p.vel, delta);
        p.life -= delta;
        const t = Math.max(p.life / p.maxLife, 0);
        if (p.mesh.material) p.mesh.material.opacity = t;
        // shrink slightly
        const s = Math.max(0.001, p.mesh.scale.x * (1 - 0.6 * delta));
        p.mesh.scale.setScalar(s);
        if (p.life <= 0) {
          // return to pool if enabled
          if (p.pooled) {
            p.mesh.visible = false;
            returnPooledParticle({ mesh: p.mesh, mat: p.mat });
          } else {
            scene.remove(p.mesh);
          }
          heartParticles.splice(i, 1);
        }
      }

      // Keep helper colliders synced with their target objects and handle hover animations
      if (helperColliders) {
        helperColliders.children.forEach(c => {
          if (c.userData && c.userData.target) {
            const t = c.userData.target;
            c.position.copy(t.position);
            // scale colliders by camera distance so screen-space hit size is more stable
            if (c.userData.baseRadius) {
              const dist = camera.position.distanceTo(c.position);
              const scaleFactor = Math.max(0.4, (dist * 0.08)); // heuristic
              c.scale.setScalar(c.userData.baseRadius * scaleFactor);
            }

            // Hover animation: scale up and glow
            const targetScale = c.userData.isHovered ? 1.3 : 1.0;
            const currentScale = t.scale.x; // assume uniform scale
            const newScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 8); // smooth lerp
            t.scale.setScalar(newScale);

            // Glow effect for sprites
            if (t.isSprite && t.material) {
              const targetEmissive = c.userData.isHovered ? 0.4 : 0.0;
              const currentEmissive = t.material.emissive ? t.material.emissive.r : 0; // assuming grayscale
              const newEmissive = THREE.MathUtils.lerp(currentEmissive, targetEmissive, delta * 8);
              if (t.material.emissive) {
                t.material.emissive.setScalar(newEmissive);
              }
            }
          }
        });
      }
      // Update any text pulse
      scene.traverse((obj) => {
        if (obj.isMesh && obj.geometry && obj.geometry.type === 'TextGeometry') {
          obj.scale.setScalar(1.0 + Math.sin(elapsed + (obj.userData.pulse || 0)) * 0.02);
        }
      });

      // Update Nica hover animation
      if (textMesh && textMesh.userData.isHovered) {
        // Gentle hover glow and slight scale
        const targetScale = 1.1;
        const currentScale = textMesh.scale.x;
        const newScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 6);
        textMesh.scale.set(newScale, newScale, newScale);
        const targetEmissive = 0.6;
        const currentEmissive = textMesh.material.emissive.r;
        const newEmissive = THREE.MathUtils.lerp(currentEmissive, targetEmissive, delta * 6);
        textMesh.material.emissive.setScalar(newEmissive);
      } else if (textMesh) {
        // Return to normal
        const targetScale = 1.0;
        const currentScale = textMesh.scale.x;
        const newScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 6);
        textMesh.scale.set(newScale, newScale, newScale);
        const targetEmissive = 0.3;
        const currentEmissive = textMesh.material.emissive.r;
        const newEmissive = THREE.MathUtils.lerp(currentEmissive, targetEmissive, delta * 6);
        textMesh.material.emissive.setScalar(newEmissive);
      }

      // Update Nica click animation: Romantic gentle sway with floating hearts
      if (textMesh && textMesh.userData.clickAnimationTime < textMesh.userData.clickAnimationDuration) {
        const progress = textMesh.userData.clickAnimationTime / textMesh.userData.clickAnimationDuration;
        const easeProgress = progress < 0.5 
          ? 2 * progress * progress 
          : -1 + (4 - 2 * progress) * progress; // smooth easing curve
        
        // Gentle side-to-side sway: romantic waltz movement
        const sway = Math.sin(progress * Math.PI * 3) * 0.15; // subtle left-right
        textMesh.position.x = 0 + sway;
        
        // Soft up-down breathing motion: like a gentle heartbeat
        const breathe = Math.sin(progress * Math.PI * 2.5) * 0.1;
        textMesh.position.z = 0.9 + breathe;
        
        // Soft Y-axis rotation: gentle turning to show the text
        textMesh.rotation.y = Math.sin(progress * Math.PI * 2) * 0.2;
        
        // Subtle X-axis tilt: graceful nod
        textMesh.rotation.x = Math.sin(progress * Math.PI * 1.5) * 0.1;
        
        // Gentle scale pulse: heartbeat-like pulsing
        const scalePulse = 1.0 + Math.sin(progress * Math.PI * 3) * 0.08;
        textMesh.scale.set(scalePulse, scalePulse, scalePulse);
        
        // Soft warm glow: transitions between rose and soft pink
        const glowPhase = Math.sin(progress * Math.PI * 2.5);
        if (glowPhase > 0) {
          textMesh.material.emissive.setHex(0xff69b4); // light pink on the rise
        } else {
          textMesh.material.emissive.setHex(0xffc0cb); // pale pink on the fall
        }
        textMesh.material.emissiveIntensity = 0.4 + Math.sin(progress * Math.PI * 2.5) * 0.35;
        
        // Spawn gentle heart particles floating upward around Nica
        const spawnRate = 0.15; // every 15% progress, spawn some hearts
        if (Math.floor(progress / spawnRate) > Math.floor((textMesh.userData.clickAnimationTime - delta) / textMesh.userData.clickAnimationDuration / spawnRate)) {
          for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2 + progress * Math.PI;
            const dist = 0.4 + Math.random() * 0.2;
            const gentlePos = new THREE.Vector3(
              textMesh.position.x + Math.cos(angle) * dist,
              textMesh.position.y + Math.sin(angle) * dist,
              textMesh.position.z + 0.2
            );
            // Spawn with gentle upward velocity
            let sp;
            const pooled = getPooledParticle();
            if (pooled) {
              sp = pooled.mesh;
              sp.material = pooled.mat;
              sp.visible = true;
            } else {
              const tex = makeSmallHeartTextureHex('#ff6fa8', 64);
              const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
              sp = new THREE.Sprite(mat);
              scene.add(sp);
            }
            sp.position.copy(gentlePos);
            const vel = new THREE.Vector3(
              (Math.random() - 0.5) * 0.3,
              0.5 + Math.random() * 0.3, // upward
              (Math.random() - 0.5) * 0.2
            );
            sp.scale.setScalar(0.06);
            heartParticles.push({ mesh: sp, vel: vel, life: 1.5, maxLife: 1.5, pooled: !!pooled, mat: sp.material });
          }
        }
        
        textMesh.userData.clickAnimationTime += delta;
      } else if (textMesh && textMesh.userData.clickAnimationTime >= textMesh.userData.clickAnimationDuration) {
        // Reset to normal state gracefully
        textMesh.position.set(0, 0, 0.9);
        textMesh.rotation.set(0, 0, 0);
        textMesh.scale.set(1.0, 1.0, 1.0);
        textMesh.material.emissiveIntensity = 0.3;
        textMesh.material.emissive.setHex(0xff1493);
      }

      controls.update();
      renderer.render(scene, camera);
    });

    // Periodic maintenance: ensure counts of cute sprites and floating hearts
    setInterval(() => {
      while (cuteGroup.children.length < TARGET_CUTE) createCuteSprite();
      while (floatingHearts.length < TARGET_FLOATING) spawnFloatingHeart();
    }, 2500);
  } catch (err) {
    report(err);
  }
})();
