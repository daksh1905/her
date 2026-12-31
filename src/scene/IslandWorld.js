import * as THREE from 'three';
import {
  createWoodPlankTexture,
  createSandTexture,
  createWelcomeBannerTexture,
  createNeonSignTexture,
  createGlowSpriteTexture,
  createHeartSpriteTexture,
  loadGalleryPhotoTexture,
} from './Textures';
import { STORY_CONFIG } from '../storyConfig';

export class IslandWorld {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.woodTex = createWoodPlankTexture('#5d3c28', '#3c2416', '#7b5239');
    this.woodTex.repeat.set(2, 4);
    this.floorWoodTex = createWoodPlankTexture('#4a2f24', '#2e1b13', '#664133');
    this.floorWoodTex.repeat.set(3, 3);
    this.sandTex = createSandTexture();
    this.glowTex = createGlowSpriteTexture();
    this.heartSpriteTex = createHeartSpriteTexture();

    this.waterMesh = null;
    this.yachtGroup = null;
    this.danceTiles = [];
    this.discoSpots = [];
    this.ferrisWheelGroup = null;
    this.ferrisCabins = [];
    this.heroCabin = null;
    this.heartBulbs = [];
    this.heartFloorMat = null;
    this.heartLight = null;
    this.heartGlowLevel = 0;
    this.heartParticles = null;
    this.floatingLanterns = [];
    this.stringLightMeshes = [];
    this.galleryPhotoMats = [];
    this.galleryPhotoMeshes = [];
    this.galleryPhotoUrls = STORY_CONFIG.photos.map((p) => p.src);
    this.palmCrowns = [];

    this.buildWaterAndSkyDecor();
    this.buildIslandTerrain();
    this.buildWelcomePier();
    this.buildGalleryRoom();
    this.buildYachtPier();
    this.buildDanceFloor();
    this.buildFerrisWheel();
    this.buildHeartAndCabin();
    this.buildVegetationAndPaths();
  }

  buildWaterAndSkyDecor() {
    // Rich shimmering night ocean
    const waterGeo = new THREE.PlaneGeometry(240, 240, 18, 18);
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#112a52',
      emissive: '#0a1e3e',
      emissiveIntensity: 0.45,
      roughness: 0.24,
      metalness: 0.65,
    });
    this.waterMesh = new THREE.Mesh(waterGeo, waterMat);
    this.waterMesh.rotation.x = -Math.PI / 2;
    this.waterMesh.position.y = 0;
    this.waterMesh.receiveShadow = true;
    this.group.add(this.waterMesh);

    // Subtle glowing turquoise lagoon ring around island shore
    const lagoonGeo = new THREE.RingGeometry(19, 27.5, 48);
    const lagoonMat = new THREE.MeshBasicMaterial({
      color: '#2be4e4',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const lagoon = new THREE.Mesh(lagoonGeo, lagoonMat);
    lagoon.rotation.x = -Math.PI / 2;
    lagoon.position.y = 0.04;
    this.group.add(lagoon);

    // Moon in back-right sky casting romantic reflection over the water
    const moonGroup = new THREE.Group();
    moonGroup.position.set(34, 34, -56);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 28, 28),
      new THREE.MeshBasicMaterial({ color: '#fff7e6' })
    );
    moonGroup.add(moon);

    const haloMat = new THREE.SpriteMaterial({
      map: createGlowSpriteTexture('rgba(255,248,225,0.85)', 'rgba(180,150,255,0)'),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(28, 28, 1);
    moonGroup.add(halo);
    this.group.add(moonGroup);

    // Twinkling floating firefly/star particles over island
    const fireflyCount = 120;
    const fPos = new Float32Array(fireflyCount * 3);
    for (let i = 0; i < fireflyCount; i++) {
      fPos[i * 3] = (Math.random() - 0.5) * 58;
      fPos[i * 3 + 1] = 1.2 + Math.random() * 14;
      fPos[i * 3 + 2] = (Math.random() - 0.5) * 52;
    }
    const fGeo = new THREE.BufferGeometry();
    fGeo.setAttribute('position', new THREE.BufferAttribute(fPos, 3));
    const fMat = new THREE.PointsMaterial({
      size: 0.45,
      map: this.glowTex,
      color: '#ffd6eb',
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.fireflies = new THREE.Points(fGeo, fMat);
    this.group.add(this.fireflies);
  }

  buildIslandTerrain() {
    // Organic rounded tropical island mound
    const sandMat = new THREE.MeshStandardMaterial({
      map: this.sandTex,
      color: '#c9a690',
      roughness: 0.92,
      metalness: 0.02,
    });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(20.5, 24.5, 1.35, 42), sandMat);
    base.scale.set(1.18, 1, 0.96);
    base.position.set(0, -0.02, 0.5);
    base.receiveShadow = true;
    this.group.add(base);

    // Soft glowing shoreline foam ring
    const foam = new THREE.Mesh(
      new THREE.TorusGeometry(22.2, 0.35, 8, 56),
      new THREE.MeshBasicMaterial({ color: '#87f3ff', transparent: true, opacity: 0.22 })
    );
    foam.rotation.x = Math.PI / 2;
    foam.scale.set(1.16, 0.95, 1);
    foam.position.set(0, 0.07, 0.5);
    this.group.add(foam);

    // Slight grassy/floral mound pads behind gallery & cabin for lush silhouette
    const grassMat = new THREE.MeshStandardMaterial({ color: '#274c45', roughness: 0.9 });
    [
      [-15, 0.65, -8, 6.2],
      [16, 0.65, -1, 5.5],
      [0, 0.62, -13, 8.2],
    ].forEach(([x, y, z, r]) => {
      const patch = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, 0.32, 18), grassMat);
      patch.position.set(x, y, z);
      patch.receiveShadow = true;
      this.group.add(patch);
    });
  }

  addLanternPost(x, y, z, color = '#ffbe76') {
    const g = new THREE.Group();
    g.position.set(x, y, z);

    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 1.55, 8),
      new THREE.MeshStandardMaterial({ color: '#2d1c15', roughness: 0.75 })
    );
    pole.position.y = 0.77;
    pole.castShadow = true;
    g.add(pole);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.16, 6),
      new THREE.MeshStandardMaterial({ color: '#2a1812', roughness: 0.6 })
    );
    cap.position.y = 1.62;
    g.add(cap);

    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.28, 0.22),
      new THREE.MeshBasicMaterial({ color })
    );
    bulb.position.y = 1.44;
    g.add(bulb);

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.glowTex,
        color,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    glow.position.y = 1.44;
    glow.scale.set(1.25, 1.25, 1);
    g.add(glow);

    this.group.add(g);
    this.floatingLanterns.push({ bulb, glow, phase: Math.random() * Math.PI * 2 });
    return g;
  }

  addStringLights(p1, p2, count = 9, sag = 0.65, color = '#ffd89b') {
    const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
    const bulbMat = new THREE.MeshBasicMaterial({ color });
    const curvePts = [];
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const pt = new THREE.Vector3().lerpVectors(p1, p2, t);
      pt.y -= Math.sin(t * Math.PI) * sag;
      curvePts.push(pt);
      if (i > 0 && i < count) {
        const bulb = new THREE.Mesh(bulbGeo, bulbMat);
        bulb.position.copy(pt);
        this.group.add(bulb);
        this.stringLightMeshes.push(bulb);
      }
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(curvePts);
    const lineMat = new THREE.LineBasicMaterial({ color: '#2b1e2e', transparent: true, opacity: 0.7 });
    this.group.add(new THREE.Line(lineGeo, lineMat));
  }

  buildWelcomePier() {
    const woodMat = new THREE.MeshStandardMaterial({ map: this.woodTex, roughness: 0.78 });
    const postMat = new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.8 });

    // Wooden boardwalk deck extending from Z = 16 to Z = 30
    const deck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 14.5), woodMat);
    deck.position.set(0, 0.72, 22.8);
    deck.receiveShadow = true;
    deck.castShadow = true;
    this.group.add(deck);

    // Support pilings & side bollards + warm lanterns
    for (let z = 17.5; z <= 29.0; z += 3.8) {
      [-2.0, 2.0].forEach((x) => {
        const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.9, 8), postMat);
        piling.position.set(x, 0.1, z);
        this.group.add(piling);
        this.addLanternPost(x, 0.84, z, z === 17.5 ? '#ff9ecb' : '#ffc87a');
      });
    }

    // String lights down the pier sides
    this.addStringLights(new THREE.Vector3(-2, 2.35, 17.5), new THREE.Vector3(-2, 2.35, 29), 8, 0.35);
    this.addStringLights(new THREE.Vector3(2, 2.35, 17.5), new THREE.Vector3(2, 2.35, 29), 8, 0.35);

    // Grand Welcome Arch facing South (+Z)
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0.84, 17.6);
    [-2.4, 2.4].forEach((x) => {
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 4.9, 10), postMat);
      pillar.position.set(x, 2.45, 0);
      pillar.castShadow = true;
      archGroup.add(pillar);
    });
    const archTop = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.14, 10, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#4d2c20', roughness: 0.65 })
    );
    archTop.position.set(0, 4.6, 0);
    archGroup.add(archTop);

    // Welcome arch glowing fairy bulbs
    for (let i = 0; i <= 16; i++) {
      const a = (i / 16) * Math.PI;
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 8, 8),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? '#ffd89b' : '#ff96c5' })
      );
      b.position.set(Math.cos(a) * 2.4, 4.6 + Math.sin(a) * 2.4, 0.16);
      archGroup.add(b);
    }

    // Welcome plaque
    const bannerTex = createWelcomeBannerTexture(STORY_CONFIG.welcomeSubtitle, STORY_CONFIG.welcomeTitle);
    const plaque = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 1.54),
      new THREE.MeshBasicMaterial({ map: bannerTex, transparent: true, side: THREE.DoubleSide })
    );
    plaque.position.set(0, 4.95, 0.12);
    archGroup.add(plaque);

    const welcomeLight = new THREE.PointLight('#ffb7d5', 6, 14, 1.6);
    welcomeLight.position.set(0, 4.0, 1.5);
    archGroup.add(welcomeLight);

    this.group.add(archGroup);
  }

  buildGalleryRoom() {
    // Cozy warm wooden photo gallery room facing South (+Z) — completely unobstructed front!
    const room = new THREE.Group();
    room.position.set(-11.5, 0.66, 2.5);
    this.group.add(room);

    const W = 13.0;
    const D = 8.4;
    const H = 5.6;

    const wallMat = new THREE.MeshStandardMaterial({ color: '#3b2434', roughness: 0.85 });
    const trimMat = new THREE.MeshStandardMaterial({ color: '#261420', roughness: 0.65 });
    const floorMat = new THREE.MeshStandardMaterial({ map: this.floorWoodTex, roughness: 0.55, metalness: 0.08 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#221329', roughness: 0.78 });

    // Wooden floor
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.24, D), floorMat);
    floor.position.y = 0.08;
    floor.receiveShadow = true;
    room.add(floor);

    // Subtle stone entrance step
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 1.8), floorMat);
    step.position.set(0, 0.02, D / 2 + 0.7);
    room.add(step);

    // Glowing pink-gold circular carpet in center of gallery
    const rug = new THREE.Mesh(
      new THREE.CylinderGeometry(2.35, 2.42, 0.06, 36),
      new THREE.MeshStandardMaterial({
        color: '#a8336e',
        emissive: '#ff4fa3',
        emissiveIntensity: 0.45,
        roughness: 0.7,
      })
    );
    rug.position.set(0, 0.21, 0.35);
    room.add(rug);

    const rugRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.4, 0.065, 8, 42),
      new THREE.MeshBasicMaterial({ color: '#ffb8da' })
    );
    rugRing.rotation.x = Math.PI / 2;
    rugRing.position.set(0, 0.24, 0.35);
    room.add(rugRing);

    // Back wall + left wall + right wall
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.35), wallMat);
    backWall.position.set(0, H / 2, -D / 2);
    backWall.receiveShadow = true;
    room.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, H, D), wallMat);
    leftWall.position.set(-W / 2, H / 2, 0);
    leftWall.receiveShadow = true;
    room.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, H, D), wallMat);
    rightWall.position.set(W / 2, H / 2, 0);
    rightWall.receiveShadow = true;
    room.add(rightWall);

    // Ceiling & warm decorative front beam (keeps view totally open!)
    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(W + 0.8, 0.38, D + 0.8), roofMat);
    ceiling.position.set(0, H + 0.15, 0);
    room.add(ceiling);

    // Front corner wooden pillars
    [-W / 2 + 0.18, W / 2 - 0.18].forEach((px) => {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.45, H, 0.45), trimMat);
      p.position.set(px, H / 2, D / 2 - 0.12);
      room.add(p);
    });

    // Warm neon cursive sign "Our Gallery" above the back frames
    const signTex = createNeonSignTexture(
      'Our Gallery',
      '#ffc2e2',
      '#ff4d9e',
      1024,
      240,
      'italic 132px "Great Vibes", cursive'
    );
    const signMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(5.6, 1.32),
      new THREE.MeshBasicMaterial({ map: signTex, transparent: true })
    );
    signMesh.position.set(0, 4.65, -D / 2 + 0.24);
    room.add(signMesh);

    // Place 6 hero framed photos: 4 on back wall + 1 on left wall + 1 on right wall
    const placements = [
      { pos: [-4.5, 2.55, -D / 2 + 0.24], rotY: 0 },
      { pos: [-1.5, 2.55, -D / 2 + 0.24], rotY: 0 },
      { pos: [1.5, 2.55, -D / 2 + 0.24], rotY: 0 },
      { pos: [4.5, 2.55, -D / 2 + 0.24], rotY: 0 },
      { pos: [-W / 2 + 0.24, 2.55, 0.35], rotY: Math.PI / 2 },
      { pos: [W / 2 - 0.24, 2.55, 0.35], rotY: -Math.PI / 2 },
    ];

    const frameMat = new THREE.MeshStandardMaterial({
      color: '#e6bd6b',
      roughness: 0.35,
      metalness: 0.65,
    });
    const matBoardMat = new THREE.MeshStandardMaterial({ color: '#fdf5f9', roughness: 0.85 });

    placements.forEach((p, idx) => {
      const cfg = STORY_CONFIG.photos[idx];
      if (!cfg) return;
      const fGroup = new THREE.Group();
      fGroup.position.set(...p.pos);
      fGroup.rotation.y = p.rotY;

      const outerFrame = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.9, 0.14), frameMat);
      fGroup.add(outerFrame);

      const matBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 1.66), matBoardMat);
      matBoard.position.z = 0.075;
      fGroup.add(matBoard);

      const photoMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
      const { texture: initialTex, fallbackDataUrl } = loadGalleryPhotoTexture(
        cfg,
        idx,
        (loadedTex, resolvedUrl) => {
          if (loadedTex) {
            photoMat.map = loadedTex;
            photoMat.needsUpdate = true;
          }
          if (resolvedUrl) {
            this.galleryPhotoUrls[idx] = resolvedUrl;
          }
        }
      );
      photoMat.map = initialTex;
      this.galleryPhotoUrls[idx] = fallbackDataUrl || cfg.src;
      this.galleryPhotoMats.push(photoMat);

      const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.53), photoMat);
      photoMesh.position.z = 0.082;
      photoMesh.userData = { photoIndex: idx, photoConfig: cfg };
      fGroup.add(photoMesh);
      this.galleryPhotoMeshes.push(photoMesh);

      // Make the outer frame clickable too for easy tapping on mobile!
      outerFrame.userData = { photoIndex: idx, photoConfig: cfg };
      this.galleryPhotoMeshes.push(outerFrame);

      // Tiny overhead museum picture light bar
      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.07, 0.14),
        new THREE.MeshBasicMaterial({ color: '#ffe6b8' })
      );
      bar.position.set(0, 1.15, 0.2);
      fGroup.add(bar);

      room.add(fGroup);
    });

    // Potted corner plants inside gallery
    [
      [-5.5, 0.2, 3.0],
      [5.5, 0.2, 3.0],
      [-5.6, 0.2, -3.2],
      [5.6, 0.2, -3.2],
    ].forEach(([px, py, pz]) => {
      const pot = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.24, 0.62, 10),
        new THREE.MeshStandardMaterial({ color: '#6e4537', roughness: 0.75 })
      );
      pot.position.set(px, py + 0.31, pz);
      room.add(pot);
      for (let i = 0; i < 5; i++) {
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.85, 6),
          new THREE.MeshStandardMaterial({ color: '#2b6f55', roughness: 0.7 })
        );
        const a = (i / 5) * Math.PI * 2;
        leaf.position.set(px + Math.cos(a) * 0.14, py + 0.85, pz + Math.sin(a) * 0.14);
        leaf.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45);
        room.add(leaf);
      }
    });

    // Cozy warm interior lighting (no harsh shadows, lush pink/amber museum glow)
    const light1 = new THREE.PointLight('#ffd8b5', 14, 18, 1.4);
    light1.position.set(-2.5, 4.4, 0.8);
    room.add(light1);

    const light2 = new THREE.PointLight('#ffb0da', 12, 18, 1.4);
    light2.position.set(2.5, 4.4, 0.8);
    room.add(light2);

    // Fairy lights across the front doorway arch
    this.addStringLights(
      new THREE.Vector3(-11.5 - 6.0, 5.7, 2.5 + 4.15),
      new THREE.Vector3(-11.5 + 6.0, 5.7, 2.5 + 4.15),
      12,
      0.55,
      '#ffe2b0'
    );
  }

  buildYachtPier() {
    const woodMat = new THREE.MeshStandardMaterial({ map: this.woodTex, roughness: 0.75 });
    const postMat = new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.82 });

    // Wooden dock extending West from island shore (-15.5 to -25.6, Z = -7.5)
    const dock = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.26, 3.0), woodMat);
    dock.position.set(-20.5, 0.72, -7.5);
    dock.receiveShadow = true;
    this.group.add(dock);

    [-16.8, -20.5, -24.2].forEach((x) => {
      [-1.35, 1.35].forEach((dz) => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.8, 8), postMat);
        p.position.set(x, 0.08, -7.5 + dz);
        this.group.add(p);
        this.addLanternPost(x, 0.84, -7.5 + dz, '#9be7ff');
      });
    });

    // Sleek White Luxury Yacht floating right at the end of the dock
    const yacht = new THREE.Group();
    yacht.position.set(-30.0, 0.22, -7.5);
    this.yachtGroup = yacht;

    const hullMat = new THREE.MeshStandardMaterial({ color: '#f3f5fa', roughness: 0.28, metalness: 0.15 });
    const darkGlassMat = new THREE.MeshStandardMaterial({
      color: '#223859',
      emissive: '#ffd59c',
      emissiveIntensity: 0.35,
      roughness: 0.15,
      metalness: 0.75,
    });
    const teakMat = new THREE.MeshStandardMaterial({ color: '#9c6644', roughness: 0.55 });
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#e9d8fd', roughness: 0.75 });
    const railMat = new THREE.MeshStandardMaterial({ color: '#dde5f0', metalness: 0.8, roughness: 0.25 });

    // Main hull
    const hull = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.35, 4.4), hullMat);
    hull.position.set(-0.2, 0.45, 0);
    hull.castShadow = true;
    yacht.add(hull);

    // Tapered bow pointing West (-X)
    const bow = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.8, 4), hullMat);
    bow.rotation.z = Math.PI / 2;
    bow.rotation.x = Math.PI / 4;
    bow.scale.set(0.55, 1, 1.1);
    bow.position.set(-6.0, 0.52, 0);
    yacht.add(bow);

    // Teak aft deck
    const deck = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.14, 4.1), teakMat);
    deck.position.set(0, 1.14, 0);
    yacht.add(deck);

    // Upper cabin bridge
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.55, 3.2), hullMat);
    cabin.position.set(-1.5, 1.92, 0);
    yacht.add(cabin);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(4.52, 0.65, 3.28), darkGlassMat);
    windshield.position.set(-1.5, 2.1, 0);
    yacht.add(windshield);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.2, 3.4), hullMat);
    roof.position.set(-1.5, 2.75, 0);
    yacht.add(roof);

    // Aft cozy lounge sofa
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 2.6), sofaMat);
    sofa.position.set(2.4, 1.45, 0);
    yacht.add(sofa);
    const pillow = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.35, 0.45),
      new THREE.MeshStandardMaterial({ color: '#ff85b3', roughness: 0.7 })
    );
    pillow.position.set(2.6, 1.72, -0.8);
    yacht.add(pillow);

    // Glowing deck strip lights & cyan waterline glow
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(8.9, 0.08, 4.48),
      new THREE.MeshBasicMaterial({ color: '#8ef5ff' })
    );
    strip.position.set(-0.2, 0.08, 0);
    yacht.add(strip);

    // Aft deck railings
    [
      [2.6, 1.78, -2.0],
      [2.6, 1.78, 2.0],
    ].forEach(([rx, ry, rz]) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 0.08), railMat);
      rail.position.set(rx, ry, rz);
      yacht.add(rail);
    });

    const yachtLight = new THREE.PointLight('#b3ecff', 10, 16, 1.5);
    yachtLight.position.set(2.6, 2.8, 0);
    yacht.add(yachtLight);

    const warmDeckLight = new THREE.PointLight('#ffd2a6', 8, 12, 1.5);
    warmDeckLight.position.set(1.2, 2.6, 0.8);
    yacht.add(warmDeckLight);

    // Soft glowing reflection patch underneath yacht
    const waterGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(13.5, 7.2),
      new THREE.MeshBasicMaterial({
        color: '#4de8ff',
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      })
    );
    waterGlow.rotation.x = -Math.PI / 2;
    waterGlow.position.set(-0.5, -0.15, 0);
    yacht.add(waterGlow);

    this.group.add(yacht);
  }

  buildDanceFloor() {
    const df = new THREE.Group();
    df.position.set(0, 0.66, -6.5);
    this.group.add(df);

    // Raised stone rim platform
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(7.8, 0.24, 7.8),
      new THREE.MeshStandardMaterial({ color: '#2b2042', roughness: 0.6 })
    );
    rim.position.y = 0.06;
    rim.receiveShadow = true;
    df.add(rim);

    // 6x6 colorful glowing tiles
    const tileGeo = new THREE.BoxGeometry(1.12, 0.09, 1.12);
    const tileColors = ['#ff5fa2', '#9b5de5', '#00bbf9', '#fee440', '#f15bb5', '#00f5d4'];
    for (let ix = 0; ix < 6; ix++) {
      for (let iz = 0; iz < 6; iz++) {
        const col = new THREE.Color(tileColors[(ix + iz) % tileColors.length]);
        const mat = new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.65,
          roughness: 0.25,
          metalness: 0.1,
        });
        const tile = new THREE.Mesh(tileGeo, mat);
        tile.position.set((ix - 2.5) * 1.18, 0.2, (iz - 2.5) * 1.18);
        df.add(tile);
        this.danceTiles.push({ mat, phase: (ix * 0.7 + iz * 0.5) });
      }
    }

    // Glowing Neon Arch "Dance With Me?" behind the floor
    const archPillarMat = new THREE.MeshStandardMaterial({ color: '#2f1a47', roughness: 0.5 });
    [-3.9, 3.9].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 4.4, 10), archPillarMat);
      p.position.set(px, 2.2, -4.1);
      df.add(p);
    });
    const neonArch = new THREE.Mesh(
      new THREE.TorusGeometry(3.9, 0.11, 10, 42, Math.PI),
      new THREE.MeshBasicMaterial({ color: '#ff85c0' })
    );
    neonArch.position.set(0, 4.2, -4.1);
    df.add(neonArch);

    const danceTex = createNeonSignTexture(
      'Dance With Me?',
      '#ffe6f2',
      '#e03dff',
      1024,
      250,
      'italic 118px "Great Vibes", cursive'
    );
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(5.8, 1.42),
      new THREE.MeshBasicMaterial({ map: danceTex, transparent: true, side: THREE.DoubleSide })
    );
    sign.position.set(0, 5.2, -4.0);
    df.add(sign);

    // Side speaker towers
    [-4.35, 4.35].forEach((sx) => {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 2.1, 0.85),
        new THREE.MeshStandardMaterial({ color: '#1b1429', roughness: 0.65 })
      );
      box.position.set(sx, 1.1, -2.5);
      df.add(box);
      [0.65, 1.45].forEach((wy) => {
        const woofer = new THREE.Mesh(
          new THREE.RingGeometry(0.16, 0.28, 18),
          new THREE.MeshBasicMaterial({ color: '#ff85c0', side: THREE.DoubleSide })
        );
        woofer.position.set(sx, wy, -2.06);
        df.add(woofer);
      });
    });

    // Soft sweeping colored disco lights
    const disco1 = new THREE.PointLight('#ff5fa2', 14, 18, 1.4);
    disco1.position.set(-2.5, 5.2, 0.5);
    df.add(disco1);
    const disco2 = new THREE.PointLight('#5ef2ff', 12, 18, 1.4);
    disco2.position.set(2.5, 5.2, 0.5);
    df.add(disco2);
    this.discoSpots.push(disco1, disco2);
  }

  buildFerrisWheel() {
    const fwBase = new THREE.Group();
    fwBase.position.set(16.0, 0.68, -7.8);
    fwBase.rotation.y = -0.45;
    this.group.add(fwBase);

    const frameMat = new THREE.MeshStandardMaterial({ color: '#c8d6f0', metalness: 0.72, roughness: 0.3 });
    const glowRingMat = new THREE.MeshBasicMaterial({ color: '#8af0ff' });
    const glowPinkMat = new THREE.MeshBasicMaterial({ color: '#ff80c4' });

    const wheelRadius = 8.4;
    const hubY = 11.15;

    // A-frame support legs
    [-1.4, 1.4].forEach((zOff) => {
      [-3.8, 3.8].forEach((xBot) => {
        const p1 = new THREE.Vector3(xBot, 0, zOff);
        const p2 = new THREE.Vector3(0, hubY, zOff * 0.78);
        const dir = new THREE.Vector3().subVectors(p2, p1);
        const leg = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.28, dir.length(), 8),
          frameMat
        );
        leg.position.copy(p1).addScaledVector(dir, 0.5);
        leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        fwBase.add(leg);
      });
    });

    // Base boarding platform
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(5.6, 0.35, 3.8),
      new THREE.MeshStandardMaterial({ color: '#3b2c4e', roughness: 0.65 })
    );
    platform.position.set(0, 0.2, 0);
    fwBase.add(platform);

    // Rotating wheel group
    const wheel = new THREE.Group();
    wheel.position.set(0, hubY, 0);
    fwBase.add(wheel);
    this.ferrisWheelGroup = wheel;

    // Twin outer glowing rims
    [-0.7, 0.7].forEach((zOff, ri) => {
      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius, 0.14, 10, 48),
        ri === 0 ? glowRingMat : glowPinkMat
      );
      rim.position.z = zOff;
      wheel.add(rim);

      const innerRim = new THREE.Mesh(
        new THREE.TorusGeometry(wheelRadius * 0.55, 0.08, 8, 32),
        frameMat
      );
      innerRim.position.z = zOff;
      wheel.add(innerRim);
    });

    // Hub glow
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.75, 2.0, 18),
      new THREE.MeshBasicMaterial({ color: '#ffe5f4' })
    );
    hub.rotation.x = Math.PI / 2;
    wheel.add(hub);

    // 12 spokes + rotating upright gondolas
    const cabinCount = 12;
    const cabinColors = ['#ff6b9e', '#ffd166', '#72efdd', '#c77dff'];
    for (let i = 0; i < cabinCount; i++) {
      const a = (i / cabinCount) * Math.PI * 2;
      const x = Math.cos(a) * wheelRadius;
      const y = Math.sin(a) * wheelRadius;

      // Twin spokes
      [-0.7, 0.7].forEach((zOff) => {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, wheelRadius, 6), frameMat);
        spoke.position.set(x * 0.5, y * 0.5, zOff);
        spoke.rotation.z = a - Math.PI / 2;
        wheel.add(spoke);
      });

      // Cabin pivot stays upright every frame — extra roomy with cozy bench!
      const cabinPivot = new THREE.Group();
      cabinPivot.position.set(x, y, 0);

      const roofCol = cabinColors[i % cabinColors.length];
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(2.05, 0.16, 1.75),
        new THREE.MeshStandardMaterial({ color: '#2b1e3d', roughness: 0.6 })
      );
      floor.position.y = -2.18;
      cabinPivot.add(floor);

      // Cozy cushioned velvet bench inside every gondola so couple actually SITS inside!
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 0.22, 0.56),
        new THREE.MeshStandardMaterial({ color: i === 0 ? '#7a2e5c' : '#3d285c', roughness: 0.68 })
      );
      bench.position.set(0, -1.9, -0.34);
      cabinPivot.add(bench);

      const backrest = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 0.56, 0.16),
        new THREE.MeshStandardMaterial({ color: i === 0 ? '#69254f' : '#33204f', roughness: 0.72 })
      );
      backrest.position.set(0, -1.56, -0.58);
      cabinPivot.add(backrest);

      // Sleek open-air lower glass wrap & safety bar (front stays super clear to see couple!)
      const railBack = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 0.72, 0.08),
        new THREE.MeshStandardMaterial({
          color: roofCol,
          emissive: roofCol,
          emissiveIntensity: i === 0 ? 0.5 : 0.25,
          transparent: true,
          opacity: 0.52,
          roughness: 0.3,
        })
      );
      railBack.position.set(0, -1.78, -0.82);
      cabinPivot.add(railBack);

      [-0.98, 0.98].forEach((sx) => {
        const railSide = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.72, 1.65),
          new THREE.MeshStandardMaterial({
            color: roofCol,
            emissive: roofCol,
            emissiveIntensity: i === 0 ? 0.48 : 0.25,
            transparent: true,
            opacity: 0.42,
            roughness: 0.3,
          })
        );
        railSide.position.set(sx, -1.78, 0);
        cabinPivot.add(railSide);
      });

      // Delicate low front safety bar
      const frontBar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 1.98, 8),
        frameMat
      );
      frontBar.rotation.z = Math.PI / 2;
      frontBar.position.set(0, -1.52, 0.78);
      cabinPivot.add(frontBar);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(2.14, 0.18, 1.84),
        new THREE.MeshBasicMaterial({ color: i === 0 ? '#ffd6eb' : roofCol })
      );
      roof.position.y = 0.0;
      cabinPivot.add(roof);

      // Tall corner struts giving generous headroom (2.18m inside!)
      [-0.96, 0.96].forEach((cx) => {
        [-0.8, 0.8].forEach((cz) => {
          const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.18, 6), frameMat);
          strut.position.set(cx, -1.08, cz);
          cabinPivot.add(strut);
        });
      });

      // Warm cozy interior light inside the couple's hero gondola!
      if (i === 0) {
        const cabinGlow = new THREE.PointLight('#ffe0f0', 5.5, 6.5, 1.5);
        cabinGlow.position.set(0, -0.45, 0.2);
        cabinPivot.add(cabinGlow);
      }

      wheel.add(cabinPivot);
      // Subtle cozy offset for cabin floor vs hub
      this.ferrisCabins.push(cabinPivot);
      if (i === 0) {
        this.heroCabin = cabinPivot;
      }
    }

    const wheelLight = new THREE.PointLight('#a6d8ff', 10, 24, 1.4);
    wheelLight.position.set(0, hubY, 3.0);
    fwBase.add(wheelLight);
  }

  buildHeartAndCabin() {
    // Cozy wooden "Love Cabin" behind the beach heart
    const cabin = new THREE.Group();
    cabin.position.set(16.8, 0.66, 3.6);
    cabin.rotation.y = -0.55;
    this.group.add(cabin);

    const logMat = new THREE.MeshStandardMaterial({ color: '#5c3829', roughness: 0.8 });
    const roofMat = new THREE.MeshStandardMaterial({ color: '#2b1b2b', roughness: 0.72 });
    const winGlowMat = new THREE.MeshBasicMaterial({ color: '#ffd99e' });

    const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.3, 4.4), logMat);
    body.position.y = 1.65;
    body.castShadow = true;
    cabin.add(body);

    const roof = new THREE.Mesh(new THREE.ConeGeometry(4.5, 2.35, 4), roofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.08, 1, 0.88);
    roof.position.y = 4.35;
    cabin.add(roof);

    // Warm lit cabin windows & door
    [-1.65, 1.65].forEach((wx) => {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), winGlowMat);
      win.position.set(wx, 1.9, 2.24);
      cabin.add(win);
    });
    const door = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 2.1),
      new THREE.MeshStandardMaterial({ color: '#3b2116', roughness: 0.7 })
    );
    door.position.set(0, 1.05, 2.23);
    cabin.add(door);

    const cabinSign = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 0.9),
      new THREE.MeshBasicMaterial({
        map: createNeonSignTexture('Love Cabin', '#ffe0ee', '#ff4791', 768, 220, 'italic 112px "Great Vibes", cursive'),
        transparent: true,
      })
    );
    cabinSign.position.set(0, 3.55, 2.32);
    cabin.add(cabinSign);

    const porchLight = new THREE.PointLight('#ffcc88', 8, 14, 1.5);
    porchLight.position.set(0, 2.6, 3.4);
    cabin.add(porchLight);

    // ====== BIG GLOWING BEACH HEART ======
    const heartGroup = new THREE.Group();
    heartGroup.position.set(11.6, 0.69, 9.2);
    heartGroup.rotation.y = -0.3;
    this.group.add(heartGroup);

    // Build parametric heart shape for floor pad + bulb outline
    const heartShape = new THREE.Shape();
    const scale = 0.245;
    const pts = [];
    const total = 44;
    for (let i = 0; i <= total; i++) {
      const t = (i / total) * Math.PI * 2;
      const hx = 16 * Math.pow(Math.sin(t), 3) * scale;
      const hy = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
      pts.push(new THREE.Vector2(hx, hy));
      if (i === 0) heartShape.moveTo(hx, hy);
      else heartShape.lineTo(hx, hy);
    }

    const heartGeo = new THREE.ShapeGeometry(heartShape, 24);
    this.heartFloorMat = new THREE.MeshBasicMaterial({
      color: '#ff5ea8',
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const heartFloor = new THREE.Mesh(heartGeo, this.heartFloorMat);
    heartFloor.rotation.x = Math.PI / 2;
    heartFloor.position.y = 0.03;
    heartGroup.add(heartFloor);

    // 44 glowing heart-outline bulbs that cascade light up when couple steps inside!
    const bulbGeo = new THREE.SphereGeometry(0.16, 10, 10);
    for (let i = 0; i < total; i++) {
      const p = pts[i];
      const mat = new THREE.MeshBasicMaterial({ color: '#ff96c5' });
      const bulb = new THREE.Mesh(bulbGeo, mat);
      bulb.position.set(p.x, 0.24, p.y);
      heartGroup.add(bulb);

      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowTex,
          color: '#ff5fa2',
          transparent: true,
          opacity: 0.28,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      );
      glow.position.set(p.x, 0.3, p.y);
      glow.scale.set(1.0, 1.0, 1);
      heartGroup.add(glow);

      this.heartBulbs.push({ bulb, mat, glow, index: i, total });
    }

    this.heartLight = new THREE.PointLight('#ff5fa2', 3, 18, 1.35);
    this.heartLight.position.set(0, 2.2, 0);
    heartGroup.add(this.heartLight);

    // Floating heart sprites that rise when the heart lights up!
    const pCount = 26;
    const pPos = new Float32Array(pCount * 3);
    this.heartParticleMeta = [];
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 5.2;
      pPos[i * 3 + 1] = Math.random() * 4.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 4.8;
      this.heartParticleMeta.push({
        speed: 0.9 + Math.random() * 1.1,
        drift: Math.random() * Math.PI * 2,
      });
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.85,
      map: this.heartSpriteTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.heartParticles = new THREE.Points(pGeo, pMat);
    heartGroup.add(this.heartParticles);
  }

  addPalmTree(x, z, scale = 1, lean = 0.16) {
    const g = new THREE.Group();
    g.position.set(x, 0.6, z);
    g.scale.setScalar(scale);

    const trunkMat = new THREE.MeshStandardMaterial({ color: '#6b4730', roughness: 0.88 });
    const leafMat = new THREE.MeshStandardMaterial({ color: '#1f6e50', roughness: 0.68, side: THREE.DoubleSide });

    // Curved segmented trunk
    let curY = 0;
    let curX = 0;
    for (let i = 0; i < 6; i++) {
      const r = THREE.MathUtils.lerp(0.32, 0.16, i / 6);
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, 1.08, 8), trunkMat);
      seg.position.set(curX, curY + 0.5, 0);
      seg.rotation.z = -lean * (i * 0.45);
      seg.castShadow = true;
      g.add(seg);
      curX += Math.sin(lean * i * 0.45) * 0.95;
      curY += 0.96;
    }

    const crown = new THREE.Group();
    crown.position.set(curX, curY + 0.1, 0);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const frondPivot = new THREE.Group();
      frondPivot.rotation.y = a;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.55, 3.2, 5), leafMat);
      frond.scale.set(0.65, 1, 0.18);
      frond.position.set(1.4, -0.1, 0);
      frond.rotation.z = -Math.PI * 0.42;
      frondPivot.add(frond);
      crown.add(frondPivot);
    }
    g.add(crown);
    this.palmCrowns.push({ crown, phase: Math.random() * Math.PI * 2 });
    this.group.add(g);
  }

  buildVegetationAndPaths() {
    // Lush palm trees framing the island without blocking camera shots!
    const palms = [
      [-6.8, 12.6, 1.0, 0.14],
      [6.5, 12.8, 1.08, -0.16],
      [-18.8, 6.2, 1.15, 0.15],
      [-18.5, -2.5, 0.95, -0.12],
      [19.2, 10.6, 1.12, -0.18],
      [20.2, 0.5, 1.05, -0.15],
      [-9.0, -11.5, 1.1, 0.12],
      [8.2, -13.2, 1.05, -0.14],
      [1.8, -14.8, 1.18, 0.08],
      [15.8, 14.2, 0.92, 0.16],
    ];
    palms.forEach(([x, z, s, l]) => this.addPalmTree(x, z, s, l));

    // Romantic stepping stones connecting Pier -> Gallery -> Dance Floor -> Heart
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#d8c5b8', roughness: 0.88 });
    const stonePaths = [
      [0, 14.5], [-2.2, 13.0], [-4.8, 11.4], [-7.5, 9.8], [-10.0, 8.2], // pier -> gallery
      [-8.2, -1.8], [-6.0, -3.5], [-3.8, -5.0], // gallery -> dance
      [4.5, -4.0], [7.2, -2.0], [9.5, 0.5], // dance -> wheel/heart
      [4.2, 10.8], [6.8, 10.4], [9.0, 9.8], // pier -> heart
    ];
    stonePaths.forEach(([x, z]) => {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.1, 10), stoneMat);
      st.position.set(x, 0.68, z);
      st.receiveShadow = true;
      this.group.add(st);
    });

    // Warm pathway lanterns guiding eyes between zones
    [
      [-3.5, 0.65, 12.2, '#ffb6d5'],
      [4.0, 0.65, 11.8, '#ffc87a'],
      [7.8, 0.65, 11.4, '#ff8cc6'],
      [-14.5, 0.65, -4.5, '#9eeeff'],
      [6.2, 0.65, -2.8, '#ffd49b'],
      [10.2, 0.65, -5.5, '#b8c0ff'],
    ].forEach(([x, y, z, col]) => this.addLanternPost(x, y, z, col));

    // String lights linking palms to gallery & dance area for festival magic
    this.addStringLights(new THREE.Vector3(-6.8, 4.6, 12.6), new THREE.Vector3(6.5, 4.6, 12.8), 11, 0.9, '#ffd8a8');
    this.addStringLights(new THREE.Vector3(6.5, 4.5, 12.8), new THREE.Vector3(15.8, 4.2, 14.2), 8, 0.65, '#ff9ec8');
  }

  getHeroCabinWorldPosition(outVec) {
    if (!this.heroCabin) return outVec.set(16, 1.2, -7.8);
    if (this.ferrisWheelGroup) {
      this.ferrisWheelGroup.updateMatrixWorld(true);
    }
    this.heroCabin.getWorldPosition(outVec);
    outVec.y -= 1.84; // seat couple right on the cozy velvet bench inside gondola!
    return outVec;
  }

  update(time, dt, heartTargetGlow = 0, wheelAngle = 0) {
    // Gentle yacht bobbing on the night sea
    if (this.yachtGroup) {
      this.yachtGroup.position.y = 0.22 + Math.sin(time * 1.15) * 0.08;
      this.yachtGroup.rotation.z = Math.sin(time * 0.85) * 0.025;
      this.yachtGroup.rotation.x = Math.cos(time * 0.95) * 0.015;
    }

    // Subtle ocean ripple shimmer
    if (this.waterMesh) {
      this.waterMesh.position.y = Math.sin(time * 0.7) * 0.03;
    }

    // Animate palm fronds softly in sea breeze
    this.palmCrowns.forEach((p) => {
      p.crown.rotation.z = Math.sin(time * 0.9 + p.phase) * 0.045;
      p.crown.rotation.x = Math.cos(time * 0.75 + p.phase) * 0.03;
    });

    // Pulse dance floor tiles & sweep disco spotlights
    this.danceTiles.forEach((tile) => {
      const wave = 0.45 + 0.55 * Math.sin(time * 3.1 + tile.phase);
      tile.mat.emissiveIntensity = 0.35 + wave * 0.75;
    });
    this.discoSpots.forEach((spot, i) => {
      spot.position.x = Math.sin(time * 1.6 + i * Math.PI) * 3.0;
      spot.position.z = Math.cos(time * 1.3 + i * Math.PI) * 2.5;
    });

    // Rotate Ferris wheel & keep every gondola upright!
    if (this.ferrisWheelGroup) {
      this.ferrisWheelGroup.rotation.z = wheelAngle;
      this.ferrisCabins.forEach((cabin) => {
        cabin.rotation.z = -wheelAngle;
      });
    }

    // Subtle lantern breathing
    this.floatingLanterns.forEach((l) => {
      const s = 1.18 + Math.sin(time * 2.2 + l.phase) * 0.14;
      l.glow.scale.set(s, s, 1);
    });

    // Drift fireflies gracefully
    if (this.fireflies) {
      this.fireflies.rotation.y = time * 0.02;
    }

    // Animate BIG GLOWING HEART cascade!
    this.heartGlowLevel = THREE.MathUtils.lerp(this.heartGlowLevel, heartTargetGlow, Math.min(1, dt * 3.2));
    const pulse = 1 + Math.sin(time * 4.2) * 0.12 * this.heartGlowLevel;
    this.heartBulbs.forEach((b) => {
      const stagger = b.index / b.total;
      const lit = THREE.MathUtils.clamp((this.heartGlowLevel * 1.35 - stagger * 0.55), 0.08, 1);
      b.glow.material.opacity = 0.18 + lit * 0.75 * pulse;
      const gs = (0.75 + lit * 1.45) * pulse;
      b.glow.scale.set(gs, gs, 1);
      b.mat.color.setHSL(0.92 - lit * 0.04, 1, 0.62 + lit * 0.25);
    });
    if (this.heartFloorMat) {
      this.heartFloorMat.opacity = 0.08 + this.heartGlowLevel * 0.42 * pulse;
    }
    if (this.heartLight) {
      this.heartLight.intensity = 2.0 + this.heartGlowLevel * 22.0 * pulse;
    }

    // Rise floating hearts when the heart is glowing!
    if (this.heartParticles) {
      this.heartParticles.material.opacity = Math.max(0, (this.heartGlowLevel - 0.12) * 0.95);
      const posAttr = this.heartParticles.geometry.getAttribute('position');
      const arr = posAttr.array;
      for (let i = 0; i < this.heartParticleMeta.length; i++) {
        const meta = this.heartParticleMeta[i];
        arr[i * 3 + 1] += meta.speed * dt * (0.4 + this.heartGlowLevel * 0.9);
        arr[i * 3] += Math.sin(time * 1.8 + meta.drift) * 0.35 * dt;
        if (arr[i * 3 + 1] > 5.8) {
          arr[i * 3 + 1] = 0.25;
        }
      }
      posAttr.needsUpdate = true;
    }
  }
}
