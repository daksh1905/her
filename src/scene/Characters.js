import * as THREE from 'three';

function makeMat(color, roughness = 0.52, metalness = 0.04, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function addCuteFace(headGroup, skinMat, isGirl = false) {
  const eyeDarkMat = makeMat('#1f111a', 0.14, 0.05);
  const irisMat = makeMat('#422130', 0.2);
  const whiteMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const browMat = makeMat('#24161e', 0.6);
  const blushMat = new THREE.MeshBasicMaterial({
    color: '#ff8da8',
    transparent: true,
    opacity: isGirl ? 0.45 : 0.26,
  });

  // Cute tiny rounded ears
  [-0.31, 0.31].forEach((ex) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 12), skinMat);
    ear.scale.set(0.62, 1.0, 0.72);
    ear.position.set(ex, -0.02, -0.01);
    headGroup.add(ear);
  });

  // Subtle cute button nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 12), skinMat);
  nose.scale.set(0.95, 0.78, 0.85);
  nose.position.set(0, -0.032, 0.315);
  headGroup.add(nose);

  // Expressive smooth glossy eyes with catchlights + soft eyebrows
  [-0.118, 0.118].forEach((ex) => {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 14), whiteMat);
    sclera.position.set(ex, 0.025, 0.285);
    sclera.scale.set(1.0, 1.08, 0.45);
    headGroup.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 14), irisMat);
    iris.position.set(ex, 0.025, 0.303);
    iris.scale.set(0.95, 1.08, 0.42);
    headGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), eyeDarkMat);
    pupil.position.set(ex, 0.024, 0.315);
    pupil.scale.set(0.95, 1.05, 0.4);
    headGroup.add(pupil);

    const highlightBig = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), whiteMat);
    highlightBig.position.set(ex + 0.016, 0.046, 0.326);
    headGroup.add(highlightBig);

    const highlightSm = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), whiteMat);
    highlightSm.position.set(ex - 0.014, 0.008, 0.324);
    headGroup.add(highlightSm);

    // Gentle arched brow
    const brow = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.011, 0.068, 4, 8),
      browMat
    );
    brow.position.set(ex, 0.106, 0.292);
    brow.rotation.z = Math.PI / 2 + (ex > 0 ? -0.14 : 0.14);
    headGroup.add(brow);

    // Soft rosy cheek blush
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), blushMat);
    cheek.scale.set(1.18, 0.72, 1);
    cheek.position.set(ex * 1.44, -0.055, 0.285);
    cheek.rotation.y = ex > 0 ? 0.42 : -0.42;
    headGroup.add(cheek);
  });

  // Warm gentle curved smile
  const smileGeo = new THREE.TorusGeometry(0.062, 0.012, 10, 20, Math.PI * 0.72);
  const smileMat = makeMat(isGirl ? '#c84b71' : '#9c5252', 0.38);
  const smile = new THREE.Mesh(smileGeo, smileMat);
  smile.position.set(0, -0.088, 0.302);
  smile.rotation.z = Math.PI * 1.14;
  headGroup.add(smile);

  if (isGirl) {
    // Festive tiny bindi
    const bindi = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#ff1e56' })
    );
    bindi.scale.set(1, 1, 0.4);
    bindi.position.set(0, 0.118, 0.318);
    headGroup.add(bindi);

    // Soft upper curved lash line
    [-0.118, 0.118].forEach((ex) => {
      const lash = new THREE.Mesh(
        new THREE.TorusGeometry(0.052, 0.01, 6, 14, Math.PI * 0.85),
        eyeDarkMat
      );
      lash.position.set(ex, 0.036, 0.312);
      lash.rotation.z = Math.PI * 0.08;
      headGroup.add(lash);
    });
  }
}

function buildGirlCharacter() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = makeMat('#e6b391', 0.56);
  const hairMat = makeMat('#1f131b', 0.58, 0.08);
  const kameezMat = makeMat('#e42b72', 0.46, 0.06); // Rich rose-magenta Punjabi suit
  const kameezTrimMat = makeMat('#f8cc6e', 0.3, 0.55, {
    emissive: '#593700',
    emissiveIntensity: 0.22,
  }); // Golden zari trim
  const salwarMat = makeMat('#ffedf3', 0.56);
  const dupattaMat = new THREE.MeshStandardMaterial({
    color: '#ffa3ca',
    roughness: 0.38,
    metalness: 0.08,
    emissive: '#751b45',
    emissiveIntensity: 0.2,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const shoeMat = makeMat('#d9a43a', 0.36, 0.45);

  // Smooth rounded salwar legs + cute curved juttis
  const makeLeg = (x) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.48, 0);

    const hipJoint = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 12), salwarMat);
    leg.add(hipJoint);

    const legGeo = new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.055, -0.4),
        new THREE.Vector2(0.072, -0.34),
        new THREE.Vector2(0.105, -0.18),
        new THREE.Vector2(0.108, -0.02),
      ],
      18
    );
    const pant = new THREE.Mesh(legGeo, salwarMat);
    pant.castShadow = true;
    leg.add(pant);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.014, 10, 18), kameezTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.35;
    leg.add(cuff);

    // Smooth rounded jutti shoe
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.09, 6, 12), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(1.0, 1.0, 0.72);
    shoe.position.set(0, -0.425, 0.045);
    leg.add(shoe);

    return leg;
  };
  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);
  bodyPivot.add(leftLeg, rightLeg);

  // Sculpted smooth Punjabi kameez (LatheGeometry silhouette!)
  const torso = new THREE.Group();
  torso.position.y = 0.52;
  bodyPivot.add(torso);

  const kameezProfile = [
    new THREE.Vector2(0.0, -0.18),
    new THREE.Vector2(0.32, -0.18), // graceful flared hem
    new THREE.Vector2(0.29, -0.04),
    new THREE.Vector2(0.235, 0.14), // natural waist curve
    new THREE.Vector2(0.205, 0.3),  // soft waist pinch
    new THREE.Vector2(0.228, 0.48), // chest
    new THREE.Vector2(0.215, 0.62), // shoulders
    new THREE.Vector2(0.12, 0.69),  // soft neckline
    new THREE.Vector2(0.075, 0.74), // neck base
  ];
  const kameez = new THREE.Mesh(new THREE.LatheGeometry(kameezProfile, 26), kameezMat);
  kameez.castShadow = true;
  torso.add(kameez);

  // Smooth golden zari border ring around kurta hem
  const bottomBorder = new THREE.Mesh(
    new THREE.TorusGeometry(0.314, 0.024, 10, 28),
    kameezTrimMat
  );
  bottomBorder.rotation.x = Math.PI / 2;
  bottomBorder.position.y = -0.165;
  torso.add(bottomBorder);

  // Delicate golden neckline arc
  const neckTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.015, 8, 22),
    kameezTrimMat
  );
  neckTrim.rotation.x = Math.PI / 2 + 0.18;
  neckTrim.position.set(0, 0.655, 0.02);
  torso.add(neckTrim);

  // Vertical soft golden placket
  const placket = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.18, 6, 12), kameezTrimMat);
  placket.scale.set(1.0, 1.0, 0.45);
  placket.position.set(0, 0.51, 0.218);
  torso.add(placket);

  // Smooth neck cylinder seamlessly connecting head & bodice
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.074, 0.088, 0.2, 16), skinMat);
  neck.position.y = 0.73;
  torso.add(neck);

  // Flowing sculpted curved Dupatta drape across shoulder!
  const frontDrapeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.64, -0.05),
    new THREE.Vector3(-0.18, 0.56, 0.19),
    new THREE.Vector3(0.02, 0.42, 0.25),
    new THREE.Vector3(0.22, 0.53, 0.17),
    new THREE.Vector3(0.23, 0.62, -0.07),
  ]);
  const frontDrape = new THREE.Mesh(
    new THREE.TubeGeometry(frontDrapeCurve, 22, 0.058, 10, false),
    dupattaMat
  );
  frontDrape.scale.set(1, 0.85, 0.85);
  torso.add(frontDrape);

  // Smooth curved back dupatta tails (using tapered rounded ribbon shapes!)
  const makeDupattaTail = (x, curveDir) => {
    const tailPivot = new THREE.Group();
    tailPivot.position.set(x, 0.62, -0.14);

    const shape = new THREE.Shape();
    shape.moveTo(-0.085, 0);
    shape.quadraticCurveTo(-0.125, -0.45, -0.11, -0.82);
    shape.quadraticCurveTo(0, -0.89, 0.11, -0.82);
    shape.quadraticCurveTo(0.125, -0.45, 0.085, 0);
    shape.quadraticCurveTo(0, 0.04, -0.085, 0);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.016,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.01,
      bevelSegments: 3,
      curveSegments: 14,
    });
    const tailMesh = new THREE.Mesh(geo, dupattaMat);
    tailPivot.add(tailMesh);

    const trim = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.014, 0.18, 4, 8),
      kameezTrimMat
    );
    trim.rotation.z = Math.PI / 2;
    trim.position.set(0, -0.82, 0.012);
    tailPivot.add(trim);

    tailPivot.rotation.set(0.22, curveDir * 0.12, curveDir * -0.15);
    return tailPivot;
  };
  const dupattaL = makeDupattaTail(-0.18, 1);
  const dupattaR = makeDupattaTail(0.18, -1);
  torso.add(dupattaL, dupattaR);

  // Smooth rounded arms with seamless shoulder spheres + golden bangles
  const makeArm = (x) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.61, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 14), kameezMat);
    arm.add(shoulder);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.23, 8, 14), kameezMat);
    sleeve.position.y = -0.14;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.013, 10, 18), kameezTrimMat);
    bangle.rotation.x = Math.PI / 2;
    bangle.position.y = -0.28;
    arm.add(bangle);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 14), skinMat);
    hand.scale.set(0.92, 1.05, 0.92);
    hand.position.y = -0.34;
    arm.add(hand);

    return arm;
  };
  const leftArm = makeArm(-0.245);
  const rightArm = makeArm(0.245);
  torso.add(leftArm, rightArm);

  // Smooth rounded head + sculpted wavy hair + jhumkas
  const head = new THREE.Group();
  head.position.y = 1.03;
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 28, 26), skinMat);
  skull.scale.set(1.0, 0.97, 0.98);
  skull.castShadow = true;
  head.add(skull);

  addCuteFace(head, skinMat, true);

  // Lush rounded hair dome
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.345, 26, 20, 0, Math.PI * 2, 0, Math.PI * 0.64),
    hairMat
  );
  hairCap.position.y = 0.032;
  hairCap.rotation.x = -0.22;
  head.add(hairCap);

  // Soft curved flowing wavy back hair (layered sculpted spheres/capsules — zero boxes!)
  const hairBackPivot = new THREE.Group();
  hairBackPivot.position.set(0, 0.02, -0.14);
  const hairLocks = [
    [0, -0.18, -0.08, 0.21, 0.34, 1.0],
    [-0.17, -0.22, -0.02, 0.14, 0.32, 0.92],
    [0.17, -0.22, -0.02, 0.14, 0.32, 0.92],
    [-0.08, -0.38, -0.06, 0.14, 0.28, 0.9],
    [0.08, -0.38, -0.06, 0.14, 0.28, 0.9],
    [0, -0.45, -0.05, 0.15, 0.2, 0.95],
  ];
  hairLocks.forEach(([lx, ly, lz, r, len, sx]) => {
    const lock = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 16), hairMat);
    lock.scale.set(sx, 1, 0.72);
    lock.position.set(lx, ly, lz);
    lock.castShadow = true;
    hairBackPivot.add(lock);
  });
  head.add(hairBackPivot);

  // Soft rounded curtain bangs
  [-0.22, 0.22].forEach((bx) => {
    const bang = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), hairMat);
    bang.scale.set(0.75, 1.25, 0.82);
    bang.position.set(bx, 0.075, 0.16);
    bang.rotation.z = bx > 0 ? -0.32 : 0.32;
    head.add(bang);
  });

  // Soft crown top puff
  const topHair = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 14), hairMat);
  topHair.scale.set(1.08, 0.42, 0.95);
  topHair.position.set(0, 0.24, 0.02);
  head.add(topHair);

  // Cute glowing flower gajra pin
  const flowerCenter = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 12, 12),
    makeMat('#ffe4f0', 0.38, 0, { emissive: '#ff85b3', emissiveIntensity: 0.32 })
  );
  flowerCenter.position.set(0.23, 0.18, 0.1);
  head.add(flowerCenter);

  // Smooth gold bell jhumkas
  [-0.31, 0.31].forEach((jx) => {
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), kameezTrimMat);
    stud.position.set(jx, -0.04, 0.015);
    head.add(stud);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.07, 12), kameezTrimMat);
    bell.position.set(jx, -0.09, 0.015);
    head.add(bell);
  });

  root.scale.setScalar(0.96);

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    dupattaL,
    dupattaR,
    hairBackPivot,
  };
}

function buildBoyCharacter() {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = makeMat('#dea680', 0.56);
  const hairMat = makeMat('#1a141c', 0.58, 0.06);
  const shirtMat = makeMat('#f1f5fc', 0.52); // Crisp ivory-sky casual shirt
  const jacketMat = makeMat('#293f6d', 0.54, 0.05); // Smooth navy casual overshirt
  const pantsMat = makeMat('#22293e', 0.68); // Fitted dark charcoal-navy trousers
  const shoeMat = makeMat('#f7f8fc', 0.4);
  const soleMat = makeMat('#d4dce8', 0.6);
  const goldMat = makeMat('#e0b748', 0.28, 0.72);

  // Smooth rounded trousers + curved modern white sneakers
  const makeLeg = (x) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.5, 0);

    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.112, 14, 12), pantsMat);
    leg.add(hip);

    const pant = new THREE.Mesh(new THREE.CapsuleGeometry(0.092, 0.29, 10, 16), pantsMat);
    pant.position.y = -0.2;
    pant.castShadow = true;
    leg.add(pant);

    // Smooth rounded sneaker
    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.1, 8, 14), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.scale.set(0.95, 1.0, 0.72);
    shoe.position.set(0, -0.435, 0.048);
    leg.add(shoe);

    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.1, 6, 12), soleMat);
    sole.rotation.x = Math.PI / 2;
    sole.scale.set(0.98, 1.0, 0.34);
    sole.position.set(0, -0.468, 0.048);
    leg.add(sole);

    return leg;
  };
  const leftLeg = makeLeg(-0.12);
  const rightLeg = makeLeg(0.12);
  bodyPivot.add(leftLeg, rightLeg);

  // Smooth sculpted torso (LatheGeometry shirt + curved open navy overshirt!)
  const torso = new THREE.Group();
  torso.position.y = 0.54;
  bodyPivot.add(torso);

  const shirtProfile = [
    new THREE.Vector2(0.0, -0.02),
    new THREE.Vector2(0.225, -0.02),
    new THREE.Vector2(0.232, 0.18),
    new THREE.Vector2(0.242, 0.42),
    new THREE.Vector2(0.225, 0.6),
    new THREE.Vector2(0.12, 0.67),
    new THREE.Vector2(0.078, 0.72),
  ];
  const shirt = new THREE.Mesh(new THREE.LatheGeometry(shirtProfile, 24), shirtMat);
  shirt.castShadow = true;
  torso.add(shirt);

  // Rounded leather belt + gold buckle
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.218, 0.028, 10, 24), makeMat('#3f271c', 0.45));
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.03;
  torso.add(belt);
  const buckle = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 0.035, 4, 8), goldMat);
  buckle.rotation.z = Math.PI / 2;
  buckle.position.set(0, 0.03, 0.24);
  torso.add(buckle);

  // Smooth curved open navy overshirt wrapping sides & back seamlessly (zero boxy slabs!)
  const jacketWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.248, 0.246, 0.58, 26, 1, false, Math.PI * 0.2, Math.PI * 1.6),
    jacketMat
  );
  jacketWrap.position.y = 0.34;
  jacketWrap.castShadow = true;
  torso.add(jacketWrap);

  // Rounded shoulder cap curve so overshirt transitions softly into sleeves
  const shoulderArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.058, 12, 24, Math.PI * 1.35),
    jacketMat
  );
  shoulderArc.rotation.x = Math.PI / 2;
  shoulderArc.rotation.z = Math.PI * 0.82;
  shoulderArc.position.y = 0.585;
  torso.add(shoulderArc);

  // Smooth rounded collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.024, 10, 20), shirtMat);
  collar.rotation.x = Math.PI / 2 + 0.14;
  collar.position.set(0, 0.645, 0.015);
  torso.add(collar);

  // Smooth neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.095, 0.22, 16), skinMat);
  neck.position.y = 0.72;
  torso.add(neck);

  // Smooth rounded arms with seamless shoulders & watch
  const makeArm = (x, hasWatch = false) => {
    const arm = new THREE.Group();
    arm.position.set(x, 0.59, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 14), jacketMat);
    arm.add(shoulder);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.17, 8, 14), jacketMat);
    sleeve.position.y = -0.12;
    sleeve.castShadow = true;
    arm.add(sleeve);

    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 16), shirtMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.23;
    arm.add(cuff);

    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.12, 8, 12), skinMat);
    forearm.position.y = -0.3;
    arm.add(forearm);

    if (hasWatch) {
      const watch = new THREE.Mesh(new THREE.TorusGeometry(0.057, 0.012, 8, 14), goldMat);
      watch.rotation.x = Math.PI / 2;
      watch.position.y = -0.32;
      arm.add(watch);
    }

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 14), skinMat);
    hand.position.y = -0.38;
    arm.add(hand);

    return arm;
  };
  const leftArm = makeArm(-0.275, true);
  const rightArm = makeArm(0.275, false);
  torso.add(leftArm, rightArm);

  // Smooth rounded head + sculpted soft modern hairstyle (zero box quiff!)
  const head = new THREE.Group();
  head.position.y = 1.03;
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.325, 28, 26), skinMat);
  skull.scale.set(1.0, 0.98, 0.98);
  skull.castShadow = true;
  head.add(skull);

  addCuteFace(head, skinMat, false);

  // Smooth hair dome
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.348, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.y = 0.036;
  hairCap.rotation.x = -0.24;
  head.add(hairCap);

  // Sculpted rounded swoop waves across forehead
  [
    [-0.08, 0.28, 0.14, 0.13, 0.18, 0.28],
    [0.08, 0.3, 0.11, 0.125, 0.16, -0.2],
    [0.19, 0.24, 0.08, 0.1, 0.1, -0.45],
  ].forEach(([hx, hy, hz, r, len, rotZ]) => {
    const wave = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.72, len, 10, 14), hairMat);
    wave.scale.set(1.15, 0.75, 0.88);
    wave.position.set(hx, hy, hz);
    wave.rotation.set(0.35, -0.1, Math.PI / 2 + rotZ);
    head.add(wave);
  });

  root.scale.setScalar(1.04);

  return {
    root,
    bodyPivot,
    torso,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
  };
}

export class CoupleCharacters {
  constructor(parent) {
    this.group = new THREE.Group();
    parent.add(this.group);

    this.girl = buildGirlCharacter();
    this.boy = buildBoyCharacter();

    const shadowGeo = new THREE.CircleGeometry(0.52, 20);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: '#0a0616',
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    this.girlShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.girlShadow.rotation.x = -Math.PI / 2;
    this.girlShadow.position.y = 0.025;
    this.girl.root.add(this.girlShadow);

    this.boyShadow = new THREE.Mesh(shadowGeo, shadowMat);
    this.boyShadow.rotation.x = -Math.PI / 2;
    this.boyShadow.position.y = 0.025;
    this.boy.root.add(this.boyShadow);

    this.group.add(this.boy.root, this.girl.root);
    this.spinTimer = 0;
  }

  triggerSpin() {
    this.spinTimer = 1.65;
  }

  update(time, dt, mode = 'walk', moveSpeed = 0) {
    if (this.spinTimer > 0) {
      this.spinTimer = Math.max(0, this.spinTimer - dt);
    }
    const spinning = this.spinTimer > 0;
    const isWalking = mode === 'walk' && moveSpeed > 0.05;
    const damp = 1 - Math.exp(-6.5 * dt);

    let boyX = -0.44;
    let girlX = 0.44;
    let boyRotY = 0;
    let girlRotY = 0;

    if (mode === 'dance') {
      boyX = -0.52;
      girlX = 0.52;
      boyRotY = Math.PI * 0.46;
      girlRotY = -Math.PI * 0.46 + (spinning ? (1.65 - this.spinTimer) * Math.PI * 2.4 : 0);
    } else if (mode === 'heart') {
      boyX = -0.35;
      girlX = 0.35;
      boyRotY = Math.PI * 0.38;
      girlRotY = -Math.PI * 0.38;
    } else if (mode === 'gallery') {
      boyX = -0.48;
      girlX = 0.48;
      boyRotY = 0.14;
      girlRotY = -0.14;
    } else if (mode === 'gondola') {
      boyX = -0.34;
      girlX = 0.34;
      boyRotY = 0.14;
      girlRotY = -0.14;
    } else if (mode === 'yacht') {
      boyX = -0.38;
      girlX = 0.38;
      boyRotY = 0.06;
      girlRotY = -0.06;
    }

    this.boy.root.position.x = THREE.MathUtils.lerp(this.boy.root.position.x, boyX, damp);
    this.girl.root.position.x = THREE.MathUtils.lerp(this.girl.root.position.x, girlX, damp);
    this.boy.root.rotation.y = THREE.MathUtils.lerp(this.boy.root.rotation.y, boyRotY, damp);
    this.girl.root.rotation.y = spinning
      ? girlRotY
      : THREE.MathUtils.lerp(this.girl.root.rotation.y, girlRotY, damp);

    if (isWalking) {
      const cycle = time * 7.8;
      const stride = Math.sin(cycle) * 0.44;
      this.boy.leftLeg.rotation.x = THREE.MathUtils.lerp(this.boy.leftLeg.rotation.x, stride, damp);
      this.boy.rightLeg.rotation.x = THREE.MathUtils.lerp(this.boy.rightLeg.rotation.x, -stride, damp);
      this.girl.leftLeg.rotation.x = THREE.MathUtils.lerp(this.girl.leftLeg.rotation.x, -stride * 0.9, damp);
      this.girl.rightLeg.rotation.x = THREE.MathUtils.lerp(this.girl.rightLeg.rotation.x, stride * 0.9, damp);

      this.boy.leftArm.rotation.x = -stride * 0.5;
      this.boy.rightArm.rotation.z = -0.24;
      this.boy.rightArm.rotation.x = -0.16;

      this.girl.rightArm.rotation.x = stride * 0.45;
      this.girl.leftArm.rotation.z = 0.24;
      this.girl.leftArm.rotation.x = -0.16;

      this.boy.bodyPivot.position.y = Math.abs(Math.sin(cycle)) * 0.06;
      this.girl.bodyPivot.position.y = Math.abs(Math.cos(cycle)) * 0.065;
    } else if (mode === 'dance') {
      const beat = time * 3.6;
      this.boy.leftLeg.rotation.x = Math.sin(beat) * 0.14;
      this.boy.rightLeg.rotation.x = -Math.sin(beat) * 0.14;
      this.girl.leftLeg.rotation.x = Math.cos(beat) * 0.16;
      this.girl.rightLeg.rotation.x = -Math.cos(beat) * 0.16;

      this.boy.bodyPivot.position.y = Math.abs(Math.sin(beat)) * 0.075;
      this.girl.bodyPivot.position.y = Math.abs(Math.sin(beat + 0.45)) * 0.088;
      this.boy.torso.rotation.z = Math.sin(beat * 0.5) * 0.075;
      this.girl.torso.rotation.z = -Math.sin(beat * 0.5) * 0.11;

      this.boy.leftArm.rotation.x = -0.72 + Math.sin(beat) * 0.12;
      this.boy.rightArm.rotation.x = -0.72 - Math.sin(beat) * 0.12;
      this.boy.rightArm.rotation.z = 0;
      this.girl.leftArm.rotation.x = spinning ? -1.35 : -0.72;
      this.girl.rightArm.rotation.x = spinning ? -1.35 : -0.72;
      this.girl.leftArm.rotation.z = spinning ? 0.8 : 0;
      this.girl.rightArm.rotation.z = spinning ? -0.8 : 0;
    } else if (mode === 'gondola') {
      // Cozy seated pose right inside the Ferris wheel gondola bench!
      const gentle = Math.sin(time * 1.4);
      this.boy.bodyPivot.position.y = -0.18;
      this.girl.bodyPivot.position.y = -0.17;
      this.boy.leftLeg.rotation.x = THREE.MathUtils.lerp(this.boy.leftLeg.rotation.x, -1.28, damp);
      this.boy.rightLeg.rotation.x = THREE.MathUtils.lerp(this.boy.rightLeg.rotation.x, -1.28, damp);
      this.girl.leftLeg.rotation.x = THREE.MathUtils.lerp(this.girl.leftLeg.rotation.x, -1.25, damp);
      this.girl.rightLeg.rotation.x = THREE.MathUtils.lerp(this.girl.rightLeg.rotation.x, -1.25, damp);
      this.boy.torso.rotation.z = -0.06 + gentle * 0.02;
      this.girl.torso.rotation.z = 0.08 - gentle * 0.02;
      this.boy.rightArm.rotation.x = -0.55;
      this.boy.rightArm.rotation.z = -0.28;
      this.boy.leftArm.rotation.x = -0.45;
      this.boy.leftArm.rotation.z = 0.06;
      this.girl.leftArm.rotation.x = -0.55;
      this.girl.leftArm.rotation.z = 0.28;
      this.girl.rightArm.rotation.x = -0.45;
      this.girl.rightArm.rotation.z = -0.06;
      this.boy.head.rotation.x = -0.22 + gentle * 0.04;
      this.girl.head.rotation.x = -0.24 - gentle * 0.04;
      this.boy.head.rotation.y = -0.12;
      this.girl.head.rotation.y = 0.12;
    } else {
      const sway = Math.sin(time * 2.0);
      this.boy.leftLeg.rotation.x = THREE.MathUtils.lerp(this.boy.leftLeg.rotation.x, 0, damp);
      this.boy.rightLeg.rotation.x = THREE.MathUtils.lerp(this.boy.rightLeg.rotation.x, 0, damp);
      this.girl.leftLeg.rotation.x = THREE.MathUtils.lerp(this.girl.leftLeg.rotation.x, 0, damp);
      this.girl.rightLeg.rotation.x = THREE.MathUtils.lerp(this.girl.rightLeg.rotation.x, 0, damp);

      this.boy.bodyPivot.position.y = Math.sin(time * 2.1) * 0.022;
      this.girl.bodyPivot.position.y = Math.sin(time * 2.3 + 0.6) * 0.026;
      this.boy.torso.rotation.z = sway * 0.028;
      this.girl.torso.rotation.z = -sway * 0.036;

      if (mode === 'heart') {
        this.boy.rightArm.rotation.x = -0.45;
        this.boy.rightArm.rotation.z = -0.35;
        this.boy.leftArm.rotation.x = -0.22;
        this.boy.leftArm.rotation.z = 0.08;
        this.girl.leftArm.rotation.x = -0.45;
        this.girl.leftArm.rotation.z = 0.35;
        this.girl.rightArm.rotation.x = -0.22;
        this.girl.rightArm.rotation.z = -0.08;
      } else {
        this.boy.leftArm.rotation.x = sway * 0.05;
        this.boy.rightArm.rotation.x = -0.14;
        this.boy.rightArm.rotation.z = -0.2;
        this.girl.rightArm.rotation.x = -sway * 0.05;
        this.girl.leftArm.rotation.x = -0.14;
        this.girl.leftArm.rotation.z = 0.2;
      }

      if (mode === 'gallery') {
        this.boy.head.rotation.y = Math.sin(time * 0.85) * 0.2;
        this.girl.head.rotation.y = Math.sin(time * 0.85 + 0.4) * 0.24;
        this.boy.head.rotation.x = -0.12;
        this.girl.head.rotation.x = -0.14;
      } else {
        this.boy.head.rotation.x = 0;
        this.girl.head.rotation.x = 0;
        this.boy.head.rotation.y = mode === 'heart' ? 0.22 : Math.sin(time * 0.8) * 0.07;
        this.girl.head.rotation.y = mode === 'heart' ? -0.22 : -Math.sin(time * 0.8) * 0.07;
      }
    }

    // Soft silk dupatta & wavy hair motion
    const flutter = spinning ? 0.58 : isWalking ? 0.24 : 0.085;
    this.girl.dupattaL.rotation.x = 0.22 + Math.sin(time * 4.2) * flutter + (spinning ? 0.45 : 0);
    this.girl.dupattaR.rotation.x = 0.2 + Math.cos(time * 3.9) * flutter + (spinning ? 0.42 : 0);
    this.girl.hairBackPivot.rotation.x = 0.06 + Math.sin(time * 3.2) * (flutter * 0.45) + (spinning ? 0.22 : 0);
  }
}
