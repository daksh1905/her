import * as THREE from 'three';

const COLORS = [
  new THREE.Color('#ff69b4'),
  new THREE.Color('#ffd166'),
  new THREE.Color('#72efdd'),
  new THREE.Color('#c77dff'),
  new THREE.Color('#ff9a8b'),
  new THREE.Color('#8ecae6'),
];

export class FireworksSystem {
  constructor(scene, glowTexture) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.scene.add(this.group);

    this.glowTexture = glowTexture;
    this.bursts = [];
    this.cooldown = 0.6;
    this.intensity = 0; // 0 = off/rare, 1 = full show
    this.anchorPoints = [
      new THREE.Vector3(14, 24, -18),
      new THREE.Vector3(-12, 26, -20),
      new THREE.Vector3(2, 28, -24),
      new THREE.Vector3(22, 22, -10),
      new THREE.Vector3(-20, 24, -12),
    ];
  }

  launch(customOrigin = null) {
    const base =
      customOrigin ||
      this.anchorPoints[Math.floor(Math.random() * this.anchorPoints.length)].clone().add(
        new THREE.Vector3((Math.random() - 0.5) * 12, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 8)
      );

    const count = 85;
    const positions = new Float32Array(count * 3);
    const velocities = [];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const secondary = COLORS[Math.floor(Math.random() * COLORS.length)];
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      positions[i * 3] = base.x;
      positions[i * 3 + 1] = base.y;
      positions[i * 3 + 2] = base.z;

      // Spherical shell with a bit of shimmer variance
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 5.5 + Math.random() * 5.2;
      velocities.push(
        new THREE.Vector3(
          Math.sin(phi) * Math.cos(theta) * speed,
          Math.cos(phi) * speed,
          Math.sin(phi) * Math.sin(theta) * speed
        )
      );

      const mix = i % 4 === 0 ? secondary : color;
      colors[i * 3] = mix.r;
      colors[i * 3 + 1] = mix.g;
      colors[i * 3 + 2] = mix.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 1.55,
      map: this.glowTexture,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    this.group.add(points);

    const flash = new THREE.PointLight(color, 18, 36, 1.4);
    flash.position.copy(base);
    this.group.add(flash);

    this.bursts.push({
      points,
      geo,
      mat,
      flash,
      velocities,
      age: 0,
      life: 1.85 + Math.random() * 0.55,
    });
  }

  triggerVolley(count = 3) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => this.launch(), i * 240);
    }
  }

  update(dt, intensity = 0.2) {
    this.intensity = intensity;
    this.cooldown -= dt;
    if (this.intensity > 0.05 && this.cooldown <= 0) {
      this.launch();
      const baseRate = THREE.MathUtils.lerp(4.2, 0.72, Math.min(1, this.intensity));
      this.cooldown = baseRate * (0.75 + Math.random() * 0.5);
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      const t = b.age / b.life;
      if (t >= 1) {
        this.group.remove(b.points);
        this.group.remove(b.flash);
        b.geo.dispose();
        b.mat.dispose();
        this.bursts.splice(i, 1);
        continue;
      }

      const posAttr = b.geo.getAttribute('position');
      const arr = posAttr.array;
      for (let j = 0; j < b.velocities.length; j++) {
        const v = b.velocities[j];
        v.multiplyScalar(1 - Math.min(0.95, dt * 1.45));
        v.y -= dt * 2.2;
        arr[j * 3] += v.x * dt;
        arr[j * 3 + 1] += v.y * dt;
        arr[j * 3 + 2] += v.z * dt;
      }
      posAttr.needsUpdate = true;

      b.mat.opacity = Math.max(0, 1 - Math.pow(t, 1.55));
      b.mat.size = THREE.MathUtils.lerp(1.9, 0.65, t);
      b.flash.intensity = Math.max(0, 22 * (1 - t * 2.8));
    }
  }

  dispose() {
    this.bursts.forEach((b) => {
      this.group.remove(b.points);
      this.group.remove(b.flash);
      b.geo.dispose();
      b.mat.dispose();
    });
    this.bursts = [];
  }
}

