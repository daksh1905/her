import * as THREE from 'three';
import { createSkyDomeTexture, createGlowSpriteTexture } from './Textures';
import { IslandWorld } from './IslandWorld';
import { CoupleCharacters } from './Characters';
import { FireworksSystem } from './Fireworks';

function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

/**
 * Computes position & forward yaw along a CatmullRomCurve3 smoothly!
 */
function samplePath(curve, t, outPos) {
  const u = THREE.MathUtils.clamp(t, 0, 1);
  curve.getPoint(u, outPos);
  const tangent = curve.getTangent(Math.min(0.999, Math.max(0.001, u)));
  return Math.atan2(tangent.x, tangent.z);
}

export class SceneManager {
  constructor(canvas, onReady, onSelectPhoto) {
    this.canvas = canvas;
    this.onReady = onReady;
    this.onSelectPhoto = onSelectPhoto;

    this.targetProgress = 0;
    this.progress = 0;
    this.prevCharPos = new THREE.Vector3(0, 0.86, 26.8);
    this.tempCabinPos = new THREE.Vector3();
    this.heartBoost = 0;
    this.disposed = false;
    this.rafId = null;
    this.clock = new THREE.Clock();

    // Raycaster for clickable gallery photos!
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.downPos = { x: 0, y: 0 };

    // Renderer tuned for silky locked 60fps
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;

    // Scene & romantic night atmosphere
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#0c0822');
    this.scene.fog = new THREE.FogExp2('#160d34', 0.008);

    // Camera
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.2, 240);
    this.camera.position.set(0, 4.4, 34.5);
    this.camLookAt = new THREE.Vector3(0, 2.5, 15.5);

    // Sky dome
    const skyTex = createSkyDomeTexture();
    const skyDome = new THREE.Mesh(
      new THREE.SphereGeometry(140, 24, 18),
      new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
    );
    this.scene.add(skyDome);

    // Lighting
    const hemi = new THREE.HemisphereLight('#b3adff', '#2d1a38', 0.96);
    this.scene.add(hemi);

    const moonDir = new THREE.DirectionalLight('#ffeaf6', 1.15);
    moonDir.position.set(28, 36, 18);
    moonDir.castShadow = true;
    moonDir.shadow.mapSize.set(1024, 1024);
    moonDir.shadow.camera.near = 5;
    moonDir.shadow.camera.far = 92;
    moonDir.shadow.camera.left = -36;
    moonDir.shadow.camera.right = 36;
    moonDir.shadow.camera.top = 36;
    moonDir.shadow.camera.bottom = -36;
    this.scene.add(moonDir);

    const rimLight = new THREE.DirectionalLight('#74e0ff', 0.48);
    rimLight.position.set(-28, 16, -24);
    this.scene.add(rimLight);

    // World, couple & fireworks
    this.world = new IslandWorld(this.scene);
    this.couple = new CoupleCharacters(this.scene);
    this.fireworks = new FireworksSystem(this.scene, createGlowSpriteTexture());

    this.coupleLight = new THREE.PointLight('#ffe4f0', 4.6, 12, 1.45);
    this.scene.add(this.coupleLight);

    // Bake static shadows once
    this.renderer.shadowMap.needsUpdate = true;

    // ====== CONTINUOUS GROUNDED WALKING PATHS (ZERO TELEPORTING!) ======
    // Segment 1: Pier -> Arch
    this.pathPier = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.86, 26.8),
      new THREE.Vector3(0, 0.86, 21.0),
      new THREE.Vector3(0, 0.86, 15.2),
    ]);

    // Segment 2: Arch -> Stepping stones -> Front doorway -> Inside Gallery rug
    this.pathToGallery = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.86, 15.2),
      new THREE.Vector3(-4.2, 0.78, 12.2),
      new THREE.Vector3(-9.5, 0.78, 9.5),
      new THREE.Vector3(-11.5, 0.82, 7.6),
      new THREE.Vector3(-11.5, 0.9, 3.3),
    ]);

    // Segment 3: Gallery rug -> Out front doorway -> Around west side -> West pier -> Yacht deck
    this.pathToYacht = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-11.5, 0.9, 3.3),
      new THREE.Vector3(-11.5, 0.84, 8.6),
      new THREE.Vector3(-16.2, 0.76, 8.2),
      new THREE.Vector3(-19.2, 0.76, 2.5),
      new THREE.Vector3(-19.2, 0.76, -4.5),
      new THREE.Vector3(-16.8, 0.84, -7.5),
      new THREE.Vector3(-23.0, 0.88, -7.5),
      new THREE.Vector3(-27.2, 1.44, -7.5),
    ]);

    // Segment 4: Yacht deck -> Back down West pier -> Dance Floor terrace
    this.pathToDance = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-27.2, 1.44, -7.5),
      new THREE.Vector3(-22.5, 0.86, -7.5),
      new THREE.Vector3(-15.8, 0.84, -7.5),
      new THREE.Vector3(-9.0, 0.76, -6.9),
      new THREE.Vector3(-4.2, 0.78, -6.6),
      new THREE.Vector3(0, 0.92, -6.5),
    ]);

    // Segment 5: Dance Floor -> Ferris Wheel GROUND boarding platform!
    this.pathToWheel = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.92, -6.5),
      new THREE.Vector3(4.5, 0.76, -5.8),
      new THREE.Vector3(9.5, 0.76, -6.2),
      new THREE.Vector3(13.6, 0.85, -7.0),
      new THREE.Vector3(15.6, 1.05, -7.6),
    ]);

    // Segment 6: Ferris Wheel GROUND platform (after landing!) -> Beach sand -> Glowing Heart center!
    this.pathToHeart = new THREE.CatmullRomCurve3([
      new THREE.Vector3(15.6, 1.05, -7.6),
      new THREE.Vector3(13.4, 0.78, -3.2),
      new THREE.Vector3(12.2, 0.74, 2.2),
      new THREE.Vector3(11.4, 0.74, 6.6),
      new THREE.Vector3(11.6, 0.74, 9.2),
    ]);

    // Desktop hover parallax + gallery click/hover raycasting
    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);

    this.handlePointerMove = (e) => {
      if (e.pointerType !== 'touch') {
        this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
        // Show pointer cursor when hovering any framed photo in the gallery!
        const hit = this.raycastGallery(e.clientX, e.clientY);
        this.canvas.style.cursor = hit ? 'pointer' : 'default';
      }
    };

    this.handlePointerDown = (e) => {
      this.downPos.x = e.clientX;
      this.downPos.y = e.clientY;
    };

    this.handlePointerUp = (e) => {
      const dx = e.clientX - this.downPos.x;
      const dy = e.clientY - this.downPos.y;
      if (Math.hypot(dx, dy) > 8) return; // Ignore drags/scroll swipes!
      const hit = this.raycastGallery(e.clientX, e.clientY);
      if (hit && this.onSelectPhoto) {
        const { photoIndex } = hit.object.userData;
        const resolvedUrl = this.world.galleryPhotoUrls[photoIndex] || hit.object.userData.photoConfig.src;
        this.onSelectPhoto(photoIndex, resolvedUrl);
      }
    };

    window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
    this.canvas.addEventListener('pointerdown', this.handlePointerDown, { passive: true });
    this.canvas.addEventListener('pointerup', this.handlePointerUp, { passive: true });

    this.handleResize = () => this.resize();
    window.addEventListener('resize', this.handleResize);
    this.resize();

    this.animate();
    if (this.onReady) {
      setTimeout(() => {
        if (!this.disposed) this.onReady();
      }, 280);
    }
  }

  raycastGallery(clientX, clientY) {
    if (!this.world || !this.world.galleryPhotoMeshes.length) return null;
    // Only allow clicking gallery photos when reasonably near the gallery view
    if (this.progress < 0.14 || this.progress > 0.36) return null;
    this.ndc.x = (clientX / window.innerWidth) * 2 - 1;
    this.ndc.y = -(clientY / window.innerHeight) * 2 + 1;
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.world.galleryPhotoMeshes, false);
    return hits.length > 0 ? hits[0] : null;
  }

  getGalleryPhotoUrl(idx) {
    return this.world.galleryPhotoUrls[idx] || '';
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    const aspect = w / h;
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.72 ? 66 : aspect < 1.0 ? 58 : 48;
    this.camera.updateProjectionMatrix();
  }

  setTargetProgress(p) {
    this.targetProgress = THREE.MathUtils.clamp(p, 0, 1);
  }

  triggerSceneAction(chapterId) {
    if (chapterId === 'dance') {
      this.couple.triggerSpin();
      this.fireworks.launch(new THREE.Vector3(0, 18, -18));
    } else if (chapterId === 'ferris' || chapterId === 'finale') {
      this.fireworks.triggerVolley(4);
    } else if (chapterId === 'heart') {
      this.heartBoost = 1.0;
      this.fireworks.launch(new THREE.Vector3(16, 17, 4));
    } else if (chapterId === 'pier') {
      this.fireworks.launch(new THREE.Vector3(0, 22, -16));
    }
  }

  evaluateStoryState(p, time) {
    const isPortrait = this.camera.aspect < 0.85;
    const mobPull = isPortrait ? 1.18 : 1.0;
    const camPos = new THREE.Vector3();
    const lookAt = new THREE.Vector3();
    const charPos = new THREE.Vector3();
    let charYaw = Math.PI;
    let mode = 'walk';
    let lockToCabin = false;
    // Wheel idles quietly right at boarding position (-PI/2) except during full 360° ride!
    let wheelAngle = -Math.PI / 2;
    let heartGlow = 0.08;
    let fwIntensity = 0.05;

    if (p < 0.14) {
      // ===== CHAPTER 1: WELCOME PIER & ARCH =====
      const t = easeInOut(smoothstep(0.0, 0.135, p));
      charYaw = samplePath(this.pathPier, t, charPos);
      mode = t > 0.94 ? 'idle' : 'walk';

      camPos.set(
        Math.sin(t * Math.PI) * 0.6,
        THREE.MathUtils.lerp(4.4, 3.6, t),
        THREE.MathUtils.lerp(35.0, 22.0, t) * mobPull
      );
      lookAt.set(0, 2.55, THREE.MathUtils.lerp(16.0, 12.2, t));
      fwIntensity = 0.06;
    } else if (p < 0.30) {
      // ===== CHAPTER 2: WALK TO & EXPLORE "OUR GALLERY" =====
      const walkT = easeInOut(smoothstep(0.14, 0.215, p));
      const sweep = smoothstep(0.20, 0.30, p);
      if (walkT < 0.98) {
        charYaw = samplePath(this.pathToGallery, walkT, charPos);
        mode = 'walk';
      } else {
        charPos.set(-11.5, 0.9, 3.3);
        charYaw = Math.PI;
        mode = 'gallery';
      }

      // Smoothly transition camera into wide open front of gallery & sweep across all 6 photos
      const camEnter = easeInOut(smoothstep(0.14, 0.21, p));
      const startCam = new THREE.Vector3(0, 3.6, 22.0 * mobPull);
      const galCam = new THREE.Vector3(
        THREE.MathUtils.lerp(-7.2, -15.4, Math.sin(sweep * Math.PI * 0.8)),
        2.95,
        (isPortrait ? 10.6 : 8.9)
      );
      camPos.lerpVectors(startCam, galCam, camEnter);

      const startLook = new THREE.Vector3(0, 2.5, 12.2);
      const galLook = new THREE.Vector3(
        -11.5 + Math.sin((sweep - 0.5) * 2.1) * 2.6,
        2.5,
        -0.6
      );
      lookAt.lerpVectors(startLook, galLook, camEnter);
      fwIntensity = 0.0;
    } else if (p < 0.46) {
      // ===== CHAPTER 3: WALK OUT GALLERY -> ALONG PIER -> ABOARD YACHT =====
      const walkT = easeInOut(smoothstep(0.30, 0.395, p));
      if (walkT < 0.98) {
        charYaw = samplePath(this.pathToYacht, walkT, charPos);
        mode = 'walk';
      } else {
        charPos.set(-27.2, 1.44 + Math.sin(time * 1.15) * 0.08, -7.5);
        charYaw = -Math.PI / 2;
        mode = 'yacht';
      }

      // Smoothly follow couple along pier to yacht
      const followCam = new THREE.Vector3(
        charPos.x + 5.6,
        charPos.y + 3.1,
        charPos.z + (isPortrait ? 9.8 : 7.6)
      );
      const yachtCam = new THREE.Vector3(-22.2, 3.7, isPortrait ? 0.6 : -1.4);
      const settle = easeInOut(smoothstep(0.36, 0.46, p));
      camPos.lerpVectors(followCam, yachtCam, settle);
      lookAt.lerpVectors(
        charPos.clone().add(new THREE.Vector3(0, 1.1, 0)),
        new THREE.Vector3(-30.2, 2.1, -7.5),
        settle
      );
      fwIntensity = 0.05;
    } else if (p < 0.61) {
      // ===== CHAPTER 4: WALK BACK OFF YACHT -> NEON DANCE FLOOR =====
      const walkT = easeInOut(smoothstep(0.46, 0.525, p));
      if (walkT < 0.98) {
        charYaw = samplePath(this.pathToDance, walkT, charPos);
        mode = 'walk';
      } else {
        charPos.set(0, 0.92, -6.5);
        charYaw = 0;
        mode = 'dance';
      }

      const followCam = new THREE.Vector3(
        charPos.x + 3.2,
        charPos.y + 3.2,
        charPos.z + (isPortrait ? 11.2 : 9.4)
      );
      const arc = easeInOut(smoothstep(0.51, 0.61, p));
      const angle = THREE.MathUtils.lerp(0.68, -0.58, arc);
      const dist = isPortrait ? 11.4 : 9.4;
      const danceCam = new THREE.Vector3(
        Math.sin(angle) * dist,
        THREE.MathUtils.lerp(3.7, 3.3, arc),
        -6.5 + Math.cos(angle) * dist
      );
      const camBlend = easeInOut(smoothstep(0.46, 0.535, p));
      camPos.lerpVectors(followCam, danceCam, camBlend);
      lookAt.lerpVectors(
        charPos.clone().add(new THREE.Vector3(0, 1.2, 0)),
        new THREE.Vector3(0, 2.45, -8.2),
        camBlend
      );
      fwIntensity = 0.16;
    } else if (p < 0.765) {
      // ===== CHAPTER 5: WALK TO WHEEL -> SIT INSIDE GONDOLA -> FULL 360° LOOP BACK TO GROUND! =====
      const walkT = easeInOut(smoothstep(0.61, 0.642, p));
      const rideT = easeInOut(smoothstep(0.645, 0.752, p));
      const stepOffT = easeInOut(smoothstep(0.752, 0.765, p));

      if (p < 0.645) {
        // Walking across ground straight onto the Ferris wheel boarding platform!
        charYaw = samplePath(this.pathToWheel, walkT, charPos);
        mode = walkT > 0.96 ? 'gondola' : 'walk';
        wheelAngle = -Math.PI / 2;

        camPos.set(
          charPos.x - 4.2,
          charPos.y + 3.1,
          charPos.z + (isPortrait ? 11.8 : 9.6)
        );
        lookAt.copy(charPos).add(new THREE.Vector3(1.2, 1.2, -0.5));
        fwIntensity = 0.25;
      } else if (p <= 0.752) {
        // FULL 360° LOOP: bottom (-PI/2) -> top overlooking island & fireworks (+PI/2) -> back to bottom (+3*PI/2)!
        wheelAngle = THREE.MathUtils.lerp(-Math.PI / 2, Math.PI * 1.5, rideT);
        if (this.world.ferrisWheelGroup) {
          this.world.ferrisWheelGroup.rotation.z = wheelAngle;
          this.world.ferrisCabins.forEach((c) => {
            c.rotation.z = -wheelAngle;
          });
        }
        this.world.getHeroCabinWorldPosition(this.tempCabinPos);
        charPos.copy(this.tempCabinPos);
        charYaw = -0.45; // faces outward nicely through open front toward island & camera!
        mode = 'gondola';
        lockToCabin = true;

        // Sweeping camera framing the couple SITTING inside the gondola + fireworks sky behind!
        const camSide = Math.sin(rideT * Math.PI) * 2.2;
        camPos.set(
          this.tempCabinPos.x - (isPortrait ? 8.2 : 6.6) - camSide,
          this.tempCabinPos.y + 1.25,
          this.tempCabinPos.z + (isPortrait ? 11.8 : 9.4)
        );
        lookAt.set(
          this.tempCabinPos.x + 0.6,
          this.tempCabinPos.y + 0.9,
          this.tempCabinPos.z - 1.2
        );
        fwIntensity = 0.92;
      } else {
        // Gently landed right back on the boarding platform!
        wheelAngle = Math.PI * 1.5;
        charPos.set(15.6, 1.05, -7.6);
        charYaw = 0.2;
        mode = stepOffT > 0.2 ? 'walk' : 'gondola';
        camPos.set(
          THREE.MathUtils.lerp(9.0, 10.6, stepOffT),
          4.2,
          THREE.MathUtils.lerp(1.8, 3.0, stepOffT)
        );
        lookAt.set(14.8, 2.0, -5.8);
        fwIntensity = 0.55;
      }
    } else if (p < 0.89) {
      // ===== CHAPTER 6: WALK OFF PLATFORM ALONG SAND -> INTO GLOWING HEART! =====
      const walkT = easeInOut(smoothstep(0.765, 0.825, p));
      if (walkT < 0.98) {
        charYaw = samplePath(this.pathToHeart, walkT, charPos);
        mode = 'walk';
      } else {
        charPos.set(11.6, 0.74, 9.2);
        charYaw = 0.28;
        mode = 'heart';
      }

      // Heart cascades & lights up BRIGHT as they walk inside!
      heartGlow = Math.max(smoothstep(0.79, 0.85, p), this.heartBoost);

      const followCam = new THREE.Vector3(
        charPos.x - 4.8,
        charPos.y + 4.0,
        charPos.z + (isPortrait ? 10.5 : 8.8)
      );
      const heartCam = new THREE.Vector3(
        8.2,
        4.9,
        isPortrait ? 18.8 : 16.2
      );
      const camBlend = easeInOut(smoothstep(0.765, 0.84, p));
      camPos.lerpVectors(followCam, heartCam, camBlend);
      lookAt.lerpVectors(
        charPos.clone().add(new THREE.Vector3(0, 1.0, 0)),
        new THREE.Vector3(12.2, 1.9, 8.0),
        camBlend
      );
      fwIntensity = 0.35;
    } else {
      // ===== CHAPTER 7: GRAND FINALE PULL-BACK ("HAPPY NEW YEAR 2027") =====
      const t = easeInOut(smoothstep(0.89, 1.0, p));
      charPos.set(11.6, 0.74, 9.2);
      charYaw = 0.2;
      mode = 'heart';
      heartGlow = 1.0;

      // Wheel spins softly & dreamily in the background of the finale!
      wheelAngle = Math.PI * 1.5 + (time * 0.08);

      camPos.set(
        THREE.MathUtils.lerp(8.2, 0.0, t),
        THREE.MathUtils.lerp(4.9, isPortrait ? 20.5 : 17.2, t),
        THREE.MathUtils.lerp(isPortrait ? 18.8 : 16.2, isPortrait ? 58.0 : 47.5, t)
      );
      lookAt.set(
        THREE.MathUtils.lerp(12.2, 0.0, t),
        THREE.MathUtils.lerp(1.9, 4.2, t),
        THREE.MathUtils.lerp(8.0, -2.0, t)
      );
      fwIntensity = 1.0;
    }

    return { camPos, lookAt, charPos, charYaw, mode, lockToCabin, wheelAngle, heartGlow, fwIntensity };
  }

  animate() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this.animate());

    const dt = Math.min(this.clock.getDelta(), 0.05);
    const time = this.clock.elapsedTime;

    // Silky frame-rate independent scroll damping
    const progDamp = 1 - Math.exp(-3.6 * dt);
    this.progress = THREE.MathUtils.lerp(this.progress, this.targetProgress, progDamp);
    this.heartBoost = Math.max(0, this.heartBoost - dt * 0.25);

    const state = this.evaluateStoryState(this.progress, time);

    // Update island world & Ferris wheel
    this.world.update(time, dt, state.heartGlow, state.wheelAngle);

    // Lock couple 1:1 INSIDE the moving hero gondola bench with zero trailing lag!
    if (state.lockToCabin) {
      this.world.getHeroCabinWorldPosition(this.tempCabinPos);
      this.couple.group.position.copy(this.tempCabinPos);
      this.couple.group.rotation.y = state.charYaw;
      this.prevCharPos.copy(this.tempCabinPos);
      this.couple.update(time, dt, 'gondola', 0);
    } else {
      const moveSpeed = state.charPos.distanceTo(this.prevCharPos) / Math.max(dt, 0.001);
      this.prevCharPos.copy(state.charPos);

      const charDamp = 1 - Math.exp(-10.0 * dt);
      this.couple.group.position.lerp(state.charPos, charDamp);
      this.couple.group.rotation.y = lerpAngle(this.couple.group.rotation.y, state.charYaw, charDamp);
      this.couple.update(time, dt, state.mode, moveSpeed);
    }

    // Flattering soft light near couple
    this.coupleLight.position.set(
      this.couple.group.position.x,
      this.couple.group.position.y + 3.0,
      this.couple.group.position.z + 2.2
    );

    // Smooth camera glide + subtle desktop parallax
    const ptrDamp = 1 - Math.exp(-3.0 * dt);
    this.smoothPointer.lerp(this.pointer, ptrDamp);
    state.camPos.x += this.smoothPointer.x * 0.45;
    state.camPos.y -= this.smoothPointer.y * 0.25;

    const camDamp = 1 - Math.exp(-5.0 * dt);
    this.camera.position.lerp(state.camPos, camDamp);
    this.camLookAt.lerp(state.lookAt, camDamp);
    this.camera.lookAt(this.camLookAt);

    this.fireworks.update(dt, state.fwIntensity);

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('pointermove', this.handlePointerMove);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    this.canvas.removeEventListener('pointerup', this.handlePointerUp);
    this.fireworks.dispose();
    this.renderer.dispose();
  }
}
