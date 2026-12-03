/**
 * Buildora Tech - Sanctuary 3D WebGL Hero Engine (Phase 2 Visual Fidelity)
 * Precision recreation of the cinematic sanctuary environment from reference video:
 * 1. Continuous Vertical Red Energy Beam (Single tall column with soft glow, bright core, subtle upward energy)
 * 2. Subtle Depth-Aware Dust & Ash Particles (Reduced size 1-4px, low density, subtle grey ash & occasional red embers)
 * 3. Progressive Smooth Camera Walk (Maintains pillars, staircase, and railings without over-zooming)
 * 4. Balanced Dark Gothic Lighting (Subtle crimson portal glow, rich dark blue ambient and rim accents)
 * 5. Gradual Beam Dissolution into Pitch Black Void before About section
 */

(function () {
  'use strict';

  let scene, camera, renderer;
  let canvas;
  let portalMesh, portalMaterial;
  let particleSystem, particleMaterial;
  let envMesh, envMaterial;
  let candleLights = [];
  let isInitialized = false;
  let isRendering = true;
  let rafId = null;
  let clock;
  let scrollProgress = 0;
  let darknessProgress = 0;
  let dissolveProgress = 0;

  function initSanctuaryWebGL() {
    canvas = document.getElementById('sanctuary-webgl-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    clock = new THREE.Clock();

    // 1. SCENE & GOTHIC FOG
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020306, 0.024);

    // 2. CAMERA SETUP
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 768;

    camera = new THREE.PerspectiveCamera(
      isMobile ? 52 : 44,
      width / height,
      0.1,
      250
    );
    // Initial camera position at top of stairs
    camera.position.set(0, 1.85, 16.5);
    camera.lookAt(0, 0.4, -17.0);

    // 3. RENDERER WITH ACES FILMIC TONE MAPPING
    renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
      preserveDrawingBuffer: true
    });

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2.0);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05; // Balanced exposure, avoiding washed-out bloom

    // 4. ONE CONTINUOUS VERTICAL RED ENERGY BEAM (Custom GLSL Shader)
    // A single continuous vertical column stretching from the portal floor up into the vault
    const beamWidth = isMobile ? 2.8 : 3.4;
    const beamHeight = 34.0;
    const portalGeo = new THREE.PlaneGeometry(beamWidth, beamHeight, 16, 64);

    portalMaterial = new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uDarkness: { value: 0 },
        uDissolve: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uProgress;
        uniform float uDarkness;
        uniform float uDissolve;
        varying vec2 vUv;

        void main() {
          vec2 uv = vUv;
          // Center distance across the beam width (0 at center line, 1 at edges)
          float distCenter = abs(uv.x - 0.5) * 2.0;

          // Subtle, fine upward vertical energy ripples
          float ripple = sin(uv.y * 14.0 - uTime * 2.2) * 0.022
                       + cos(uv.y * 28.0 - uTime * 3.4) * 0.012;
          float warpedDist = distCenter + ripple * (1.0 - distCenter);

          // Continuous vertical energy beam profile:
          // 1. Soft atmospheric red outer glow
          float outerGlow = exp(-warpedDist * 3.2) * 0.40;
          // 2. Focused vibrant crimson column
          float midBeam = exp(-pow(warpedDist * 6.8, 1.4)) * 0.65;
          // 3. Bright, sharp, incandescent central core line
          float coreLine = exp(-pow(warpedDist * 28.0, 1.8)) * 1.15;

          // Vertical continuity: ONE continuous vertical beam
          // Soft ground anchorage at bottom
          float bottomFade = smoothstep(0.0, 0.08, uv.y);
          // Soft atmospheric diffusion at top ceiling vault
          float topFade = smoothstep(1.0, 0.88, uv.y);
          float verticalMask = bottomFade * topFade;

          // Color composition:
          // Deep atmospheric crimson edge -> radiant vermillion -> hot pink/white core
          vec3 crimsonEdge = vec3(0.85, 0.04, 0.02);
          vec3 vermillion = vec3(1.0, 0.18, 0.08);
          vec3 hotCore = vec3(1.0, 0.90, 0.85);

          vec3 col = mix(crimsonEdge, vermillion, midBeam);
          col = mix(col, hotCore, coreLine);

          // Progressive evolution:
          // Controlled subtle swell without excessive bloom
          float approachFactor = 1.0 + min(uProgress, 0.65) * 0.28;

          // Gradual disappearance matching reference (dissolves between p = 0.65 and 0.82)
          float fadeOut = (1.0 - uDissolve) * (1.0 - uDarkness);
          float beamAlpha = (outerGlow + midBeam + coreLine) * verticalMask * approachFactor * fadeOut;

          gl_FragColor = vec4(col * approachFactor, clamp(beamAlpha, 0.0, 1.0));
        }
      `
    });

    portalMesh = new THREE.Mesh(portalGeo, portalMaterial);
    // Positioned vertically at center archway
    portalMesh.position.set(0, 3.2, -16.5);
    scene.add(portalMesh);

    // 6. SUBTLE DEPTH-AWARE DUST & ASH PARTICLES (No Snowflakes)
    // Low visual density: 400 on desktop, 150 on mobile
    const particleCount = isMobile ? 150 : 400;
    const particleGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pScales = new Float32Array(particleCount);
    const pRandoms = new Float32Array(particleCount * 4); // [speed, seedX, seedY, type]

    for (let i = 0; i < particleCount; i++) {
      // 3D distribution in the camera travel volume
      pPositions[i * 3 + 0] = (Math.random() - 0.5) * 36; // X
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 16; // Y
      pPositions[i * 3 + 2] = -22 + Math.random() * 40;   // Z

      // Small subtle scale (0.25 to 0.7)
      pScales[i] = Math.random() * 0.45 + 0.25;

      pRandoms[i * 4 + 0] = Math.random() * 0.4 + 0.15; // Slow ambient drift speed
      pRandoms[i * 4 + 1] = Math.random() * 6.28;
      pRandoms[i * 4 + 2] = Math.random() * 6.28;

      // Color type:
      // 80% subtle dark grey/slate dust
      // 12% occasional tiny red ember specks near portal
      // 8% faint cool blue atmospheric dust
      const r = Math.random();
      pRandoms[i * 4 + 3] = r > 0.88 ? 1.0 : (r > 0.80 ? 2.0 : 0.0);
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
    particleGeo.setAttribute('aRandom', new THREE.BufferAttribute(pRandoms, 4));

    particleMaterial = new THREE.ShaderMaterial({
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uDarkness: { value: 0 }
      },
      vertexShader: `
        uniform float uTime;
        attribute float aScale;
        attribute vec4 aRandom;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec3 pos = position;

          // Gentle ambient float with subtle harmonic drift
          float t = uTime * aRandom.x;
          pos.x += sin(t + aRandom.y) * 0.4;
          pos.y += sin(t * 0.7 + aRandom.z) * 0.3 + (uTime * 0.05 * aRandom.x);
          // Loop vertical position seamlessly
          pos.y = mod(pos.y + 8.0, 16.0) - 8.0;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          // Tightly controlled small particle size (1.0 to 4.5px, no huge snowflakes)
          float dist = -mvPosition.z;
          float pSize = (aScale * 3.8) * (16.0 / max(dist, 2.5));
          gl_PointSize = clamp(pSize, 1.0, 4.5);

          // Subtle color palette
          if (aRandom.w > 1.5) {
            vColor = vec3(0.40, 0.60, 0.85); // Faint cool blue dust
          } else if (aRandom.w > 0.5) {
            vColor = vec3(1.0, 0.28, 0.12); // Occasional tiny red ember
          } else {
            vColor = vec3(0.50, 0.52, 0.55); // Subtle dark grey/slate ash
          }

          // Soft depth-aware fade: fades near lens to prevent clipping
          float lensFade = smoothstep(1.8, 5.0, dist);
          vAlpha = (0.18 + aScale * 0.32) * lensFade;
        }
      `,
      fragmentShader: `
        uniform float uDarkness;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          // Soft circular point sprite
          vec2 coord = gl_PointCoord - vec2(0.5);
          float dist = length(coord);
          if (dist > 0.5) discard;

          float soft = smoothstep(0.5, 0.0, dist);
          float alpha = soft * vAlpha * (1.0 - uDarkness);
          gl_FragColor = vec4(vColor, alpha);
        }
      `
    });

    particleSystem = new THREE.Points(particleGeo, particleMaterial);
    scene.add(particleSystem);

    // 7. BALANCED GOTHIC LIGHTING (Rich Dark Ambiance & Blue Accents)
    // Dark ambient light preserving architectural shadows
    const ambientLight = new THREE.AmbientLight(0x070b14, 1.5);
    scene.add(ambientLight);

    // Subtle, focused portal point light (reduced from 3.2 to 0.75, avoiding red blowout)
    const portalLight = new THREE.PointLight(0xdd2211, 0.75, 22, 2.0);
    portalLight.position.set(0, 1.2, -16.8);
    scene.add(portalLight);

    // Cool gothic blue pillar rim lighting highlighting stone relief
    const rimLightLeft = new THREE.DirectionalLight(0x183050, 1.2);
    rimLightLeft.position.set(-10, 12, 6);
    scene.add(rimLightLeft);

    const rimLightRight = new THREE.DirectionalLight(0x183050, 0.9);
    rimLightRight.position.set(10, 12, 6);
    scene.add(rimLightRight);

    // Subtle candlelight accents on balustrades
    const candlePos = [
      [-6.2, -1.2, -4.5],
      [6.2, -1.2, -4.5],
      [-4.6, -0.6, -9.5],
      [4.6, -0.6, -9.5]
    ];
    candlePos.forEach(cp => {
      const cl = new THREE.PointLight(0xff7722, 0.45, 10, 2.0);
      cl.position.set(cp[0], cp[1], cp[2]);
      scene.add(cl);
      candleLights.push(cl);
    });

    // 8. RESIZE LISTENER
    window.addEventListener('resize', onWindowResize, { passive: true });

    // 9. START LOOP
    isInitialized = true;
    animate();
  }

  function onWindowResize() {
    if (!camera || !renderer || !canvas) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 768;

    camera.aspect = width / height;
    camera.fov = isMobile ? 52 : 44;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2.0);
    renderer.setPixelRatio(dpr);
  }

  function animate() {
    rafId = requestAnimationFrame(animate);
    if (!isRendering || !renderer || !scene || !camera) return;

    const time = clock.getElapsedTime();

    // Update shaders
    if (portalMaterial) {
      portalMaterial.uniforms.uTime.value = time;
      portalMaterial.uniforms.uProgress.value = scrollProgress;
      portalMaterial.uniforms.uDarkness.value = darknessProgress;
      portalMaterial.uniforms.uDissolve.value = dissolveProgress;
    }

    if (particleMaterial) {
      particleMaterial.uniforms.uTime.value = time;
      particleMaterial.uniforms.uDarkness.value = darknessProgress;
    }

    // Delicate flicker on balustrade candles
    candleLights.forEach((cl, idx) => {
      cl.intensity = 0.35 + 0.18 * Math.sin(time * (9.0 + idx * 2.5)) + 0.10 * Math.cos(time * 17.0);
    });

    renderer.render(scene, camera);
  }

  /**
   * Called by ScrollTrigger on every scroll frame
   * @param {number} p - Scroll progress (0.0 to 1.0)
   */
  function updateSanctuaryScroll(p) {
    if (!camera) return;

    scrollProgress = p;

    // Smooth, progressive camera walk interpolation (power 1.25 ease)
    // Preserves pillars, staircase, and railings without sudden middle enlargement
    const walkFactor = Math.min(1.0, p / 0.85);
    const smoothProgress = Math.pow(walkFactor, 1.25);

    // Travel from Z=16.5 down to Z=1.5 (gradual approach, never over-zooming)
    const targetZ = 16.5 - smoothProgress * 15.0;
    // Descend from Y=1.85 down to Y=-0.25 (following staircase slope)
    const targetY = 1.85 - smoothProgress * 2.1;

    camera.position.z = targetZ;
    camera.position.y = targetY;
    // Smooth look-at tracking toward the portal archway landing
    camera.lookAt(0, 0.4 - smoothProgress * 0.45, -17.0);

    // Gradual disappearance of the red energy beam (p = 0.65 to 0.82)
    if (p >= 0.65) {
      dissolveProgress = Math.min(1.0, (p - 0.65) / 0.17);
    } else {
      dissolveProgress = 0;
    }

    // Darkness transition into pitch black void (p = 0.70 to 0.84)
    if (p >= 0.70) {
      darknessProgress = Math.min(1.0, (p - 0.70) / 0.14);
    } else {
      darknessProgress = 0;
    }

    // Pause WebGL rendering loop when completely past hero
    if (p >= 1.05 && isRendering) {
      isRendering = false;
    } else if (p < 1.05 && !isRendering) {
      isRendering = true;
    }
  }

  // Global export
  window.SanctuaryWebGL = {
    init: initSanctuaryWebGL,
    updateScroll: updateSanctuaryScroll
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSanctuaryWebGL);
  } else {
    initSanctuaryWebGL();
  }
})();
