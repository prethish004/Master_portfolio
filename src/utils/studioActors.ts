import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export interface Trackers {
  geo: <T extends THREE.BufferGeometry>(g: T) => T;
  mat: <T extends THREE.Material>(m: T) => T;
}

export interface CharacterRig {
  root: THREE.Group;
  bodyRoot: THREE.Group;
  headPivot: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: { shoulder: THREE.Group; elbow: THREE.Group };
  rightArm: { shoulder: THREE.Group; elbow: THREE.Group };
}

export interface PhoenixRig {
  root: THREE.Group;
  bodyRoll: THREE.Group;
  bodyMeshGroup: THREE.Group;
  neckPivot: THREE.Group;
  headGroup: THREE.Group;
  eyes: THREE.Mesh[];
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  leftWingOuter: THREE.Group;
  rightWingOuter: THREE.Group;
  tailPivot: THREE.Group;
  tailPlumes: THREE.Group[];
  legsPivot: THREE.Group;
  hitbox: THREE.Mesh;
  auraLight: THREE.PointLight;
  emissiveMats: THREE.MeshStandardMaterial[];
  ashPile: THREE.Group;
  ashCoalsMat: THREE.MeshBasicMaterial;
  rebirthBeam: THREE.Mesh;
  rebirthBeamMat: THREE.MeshBasicMaterial;
}

/**
 * Helper to create a smoothly tapered curved horn/spike with zero detached floating tips.
 */
function createTaperedHornGeo(
  points: THREE.Vector3[],
  baseRadius: number,
  tipRadius: number,
  tubularSegs: number,
  radialSegs: number
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    const r = baseRadius * (1 - t) + tipRadius * t * (1 - t * 0.25);
    curve.getPointAt(t, p);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const ang = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(ang);
      const cos = -Math.cos(ang);
      n.set(
        cos * N.x + sin * B.x,
        cos * N.y + sin * B.y,
        cos * N.z + sin * B.z
      ).normalize();
      positions.push(p.x + r * n.x, p.y + r * n.y, p.z + r * n.z);
    }
  }

  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * (radialSegs + 1) + j;
      const b = (i + 1) * (radialSegs + 1) + j;
      const c = (i + 1) * (radialSegs + 1) + (j + 1);
      const d = i * (radialSegs + 1) + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sample 1 — Clean Stylized Hard-Surface Developer Figurine ("Prethish G. A.")
 * Matches ~4.6-head stylized designer-toy proportions, warm South Asian skin tone,
 * plush matte slate-charcoal bomber jacket, terracotta lanyard + chest tab, brushed-silver
 * over-ear neck headphones with glowing cyan rings, full lush matte swept hair, and
 * rounded charcoal glasses with clear eyes visible behind them.
 */
export function buildStylizedCharacter(track: Trackers): CharacterRig {
  const root = new THREE.Group();
  root.position.set(0, 0, -1.48);
  root.rotation.y = Math.PI;

  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  // Calibrated matte fabrics & bright metals so nothing crushes to black in Venom Void
  const matSkin = track.mat(
    new THREE.MeshStandardMaterial({ color: 0xdda074, roughness: 0.62, metalness: 0.0 })
  );
  const matSkinWarm = track.mat(
    new THREE.MeshStandardMaterial({ color: 0xc9885f, roughness: 0.65, metalness: 0.0 })
  );
  const matHair = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.88, metalness: 0.0 })
  );
  const matHairDark = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x21242b, roughness: 0.9, metalness: 0.0 })
  );
  const matJacket = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x454f5c, roughness: 0.8, metalness: 0.03 })
  );
  const matJacketRib = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x293039, roughness: 0.86, metalness: 0.02 })
  );
  const matTee = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x2d333c, roughness: 0.85, metalness: 0.0 })
  );
  const matTrousers = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x3b434f, roughness: 0.84, metalness: 0.02 })
  );
  const matTrouserCuff = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x485260, roughness: 0.82, metalness: 0.02 })
  );
  const matSoleWhite = track.mat(
    new THREE.MeshStandardMaterial({ color: 0xeae8e2, roughness: 0.56, metalness: 0.02 })
  );
  const matSneakerUpper = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x2e3642, roughness: 0.6, metalness: 0.06 })
  );
  const matCoral = track.mat(
    new THREE.MeshStandardMaterial({ color: 0xd15030, roughness: 0.48, metalness: 0.04 })
  );
  const matTitanium = track.mat(
    new THREE.MeshStandardMaterial({
      color: 0xc2ccd6,
      roughness: 0.28,
      metalness: 0.58,
      envMapIntensity: 2.0,
    })
  );
  const matCyanRing = track.mat(new THREE.MeshBasicMaterial({ color: 0x56f0ff }));
  const matEyeWhite = track.mat(
    new THREE.MeshStandardMaterial({ color: 0xf6f4f0, roughness: 0.3, metalness: 0.0 })
  );
  const matEyeDark = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x1c1816, roughness: 0.18, metalness: 0.05 })
  );
  const matCatchlight = track.mat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const matMouth = track.mat(
    new THREE.MeshStandardMaterial({ color: 0xa6604b, roughness: 0.62, metalness: 0.0 })
  );

  // Legs — relaxed slim-straight stylized proportions, sneakers grounded at y = 0
  const legProfile = [
    new THREE.Vector2(0.06, -0.53),
    new THREE.Vector2(0.068, -0.36),
    new THREE.Vector2(0.082, -0.18),
    new THREE.Vector2(0.092, -0.02),
    new THREE.Vector2(0.088, 0.06),
  ];
  const legGeo = track.geo(new THREE.LatheGeometry(legProfile, 18));

  const createLeg = (offsetX: number) => {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(offsetX, 0.72, 0);

    const legMesh = new THREE.Mesh(legGeo, matTrousers);
    legMesh.castShadow = true;
    hipPivot.add(legMesh);

    const cuff = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.072, 0.068, 0.055, 16)),
      matTrouserCuff
    );
    cuff.position.y = -0.53;
    hipPivot.add(cuff);

    const ankle = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.048, 0.046, 0.055, 12)),
      matSkinWarm
    );
    ankle.position.y = -0.575;
    hipPivot.add(ankle);

    // Chunky cute dark-obsidian & off-white cupsole sneaker
    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(0, -0.648, 0.046);

    const sole = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.162, 0.046, 0.272, 3, 0.016)),
      matSoleWhite
    );
    sole.position.y = -0.049;
    sole.castShadow = true;
    shoeGroup.add(sole);

    const upper = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.15, 0.074, 0.246, 4, 0.03)),
      matSneakerUpper
    );
    upper.position.set(0, 0.002, -0.005);
    upper.castShadow = true;
    shoeGroup.add(upper);

    const toeCap = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.132, 0.042, 0.088, 3, 0.02)),
      matSoleWhite
    );
    toeCap.position.set(0, -0.016, 0.082);
    shoeGroup.add(toeCap);

    [-0.075, 0.075].forEach((sx) => {
      const stripe = new THREE.Mesh(
        track.geo(new THREE.BoxGeometry(0.007, 0.02, 0.095)),
        matTitanium
      );
      stripe.position.set(sx, 0.002, -0.005);
      shoeGroup.add(stripe);
    });

    [0.012, 0.042].forEach((lz) => {
      const lace = new THREE.Mesh(
        track.geo(new THREE.BoxGeometry(0.074, 0.009, 0.014)),
        matSoleWhite
      );
      lace.position.set(0, 0.04, lz);
      shoeGroup.add(lace);
    });

    hipPivot.add(shoeGroup);
    bodyRoot.add(hipPivot);
    return hipPivot;
  };

  const leftLeg = createLeg(-0.112);
  const rightLeg = createLeg(0.112);

  // Relaxed Hips (tucked smoothly under the ribbed bomber hem — zero fanny-pack bulge!)
  const pelvis = new THREE.Mesh(
    track.geo(new RoundedBoxGeometry(0.32, 0.14, 0.19, 4, 0.05)),
    matTrousers
  );
  pelvis.position.set(0, 0.76, -0.005);
  pelvis.castShadow = true;
  bodyRoot.add(pelvis);

  // Tailored Tapered Matte Slate-Charcoal Bomber Jacket (softer rounded shoulders!)
  const torsoProfile = [
    new THREE.Vector2(0.0, -0.22),
    new THREE.Vector2(0.145, -0.22),
    new THREE.Vector2(0.168, -0.14),
    new THREE.Vector2(0.184, 0.06),
    new THREE.Vector2(0.18, 0.19),
    new THREE.Vector2(0.132, 0.24),
    new THREE.Vector2(0.068, 0.255),
    new THREE.Vector2(0.0, 0.255),
  ];
  const torso = new THREE.Mesh(track.geo(new THREE.LatheGeometry(torsoProfile, 24)), matJacket);
  torso.scale.set(1.06, 1.0, 0.68);
  torso.position.y = 1.035;
  torso.castShadow = true;
  bodyRoot.add(torso);

  // Ribbed Bomber Hem & Collar
  const hemBand = new THREE.Mesh(
    track.geo(new THREE.CylinderGeometry(0.168, 0.158, 0.062, 22)),
    matJacketRib
  );
  hemBand.scale.set(1.06, 1.0, 0.7);
  hemBand.position.y = 0.825;
  bodyRoot.add(hemBand);

  const collar = new THREE.Mesh(
    track.geo(new THREE.TorusGeometry(0.088, 0.024, 10, 22)),
    matJacketRib
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.26, -0.006);
  bodyRoot.add(collar);

  // Open Bomber Front Panel Revealing Dark Crewneck Tee + Metallic Zipper Edges
  const innerTee = new THREE.Mesh(
    track.geo(new RoundedBoxGeometry(0.132, 0.4, 0.04, 3, 0.015)),
    matTee
  );
  innerTee.position.set(0, 1.045, 0.114);
  bodyRoot.add(innerTee);

  [-0.078, 0.078].forEach((lx) => {
    const placket = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.036, 0.41, 0.042, 3, 0.012)),
      matJacket
    );
    placket.position.set(lx, 1.04, 0.118);
    bodyRoot.add(placket);

    const zip = new THREE.Mesh(
      track.geo(new THREE.BoxGeometry(0.006, 0.39, 0.008)),
      matTitanium
    );
    zip.position.set(lx < 0 ? lx + 0.017 : lx - 0.017, 1.04, 0.138);
    bodyRoot.add(zip);
  });

  // Terracotta-Coral Chest Accent Patch + Lanyard Strap & Vertical ID Badge
  const chestPatch = new THREE.Mesh(
    track.geo(new RoundedBoxGeometry(0.056, 0.02, 0.014, 2, 0.004)),
    matCoral
  );
  chestPatch.position.set(0.125, 1.13, 0.122);
  bodyRoot.add(chestPatch);

  const lCurveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.056, 1.24, 0.06),
    new THREE.Vector3(-0.036, 1.1, 0.138),
    new THREE.Vector3(-0.007, 1.01, 0.146),
  ]);
  const lCurveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.056, 1.24, 0.06),
    new THREE.Vector3(0.036, 1.1, 0.138),
    new THREE.Vector3(0.007, 1.01, 0.146),
  ]);
  bodyRoot.add(
    new THREE.Mesh(track.geo(new THREE.TubeGeometry(lCurveL, 10, 0.0065, 6, false)), matCoral)
  );
  bodyRoot.add(
    new THREE.Mesh(track.geo(new THREE.TubeGeometry(lCurveR, 10, 0.0065, 6, false)), matCoral)
  );

  const idCard = new THREE.Mesh(
    track.geo(new RoundedBoxGeometry(0.064, 0.095, 0.014, 2, 0.006)),
    matCoral
  );
  idCard.position.set(0, 0.96, 0.148);
  bodyRoot.add(idCard);

  // Prominent Brushed-Titanium Over-Ear Headphones Resting Cleanly Around Collar
  const headphones = new THREE.Group();
  headphones.position.set(0, 1.29, 0.025);
  bodyRoot.add(headphones);

  const hbCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.135, -0.01, 0.085),
    new THREE.Vector3(-0.15, 0.02, -0.035),
    new THREE.Vector3(0, 0.04, -0.135),
    new THREE.Vector3(0.15, 0.02, -0.035),
    new THREE.Vector3(0.135, -0.01, 0.085),
  ]);
  headphones.add(
    new THREE.Mesh(track.geo(new THREE.TubeGeometry(hbCurve, 22, 0.018, 8, false)), matJacketRib)
  );

  [-0.128, 0.128].forEach((hx) => {
    const cup = new THREE.Group();
    cup.position.set(hx, -0.012, 0.118);
    cup.rotation.y = hx < 0 ? -0.58 : 0.58;
    cup.rotation.x = 0.25;

    const pad = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.056, 0.056, 0.028, 18)),
      matJacketRib
    );
    pad.rotation.z = Math.PI / 2;
    pad.position.x = hx < 0 ? 0.014 : -0.014;
    cup.add(pad);

    const shell = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.052, 0.046, 0.034, 18)),
      matTitanium
    );
    shell.rotation.z = Math.PI / 2;
    shell.position.x = hx < 0 ? -0.01 : 0.01;
    cup.add(shell);

    const ledRing = new THREE.Mesh(
      track.geo(new THREE.TorusGeometry(0.026, 0.0046, 6, 18)),
      matCyanRing
    );
    ledRing.rotation.y = Math.PI / 2;
    ledRing.position.x = hx < 0 ? -0.028 : 0.028;
    cup.add(ledRing);

    headphones.add(cup);
  });

  // Neck
  const neck = new THREE.Mesh(
    track.geo(new THREE.CylinderGeometry(0.06, 0.072, 0.12, 16)),
    matSkinWarm
  );
  neck.position.set(0, 1.315, 0);
  bodyRoot.add(neck);

  // Expressive Larger Stylized Head (~4.5-head proportions matching Sample 1!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.355, 0);
  headPivot.scale.setScalar(1.24);
  bodyRoot.add(headPivot);

  const headMesh = new THREE.Mesh(
    track.geo(new THREE.SphereGeometry(0.148, 24, 20)),
    matSkin
  );
  headMesh.scale.set(0.98, 1.05, 0.96);
  headMesh.position.y = 0.155;
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Ears
  [-0.14, 0.14].forEach((ex) => {
    const ear = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.033, 12, 12)), matSkin);
    ear.scale.set(0.48, 1.05, 0.78);
    ear.position.set(ex, 0.148, -0.008);
    headPivot.add(ear);
  });

  // Friendly sculpted nose & warm subtle smile
  const nose = new THREE.Mesh(
    track.geo(new RoundedBoxGeometry(0.026, 0.04, 0.03, 3, 0.012)),
    matSkin
  );
  nose.position.set(0, 0.132, 0.138);
  nose.rotation.x = -0.18;
  headPivot.add(nose);

  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.032, 0.088, 0.122),
    new THREE.Vector3(0, 0.078, 0.132),
    new THREE.Vector3(0.032, 0.088, 0.122),
  ]);
  headPivot.add(
    new THREE.Mesh(track.geo(new THREE.TubeGeometry(smileCurve, 10, 0.0048, 6, false)), matMouth)
  );

  // Warm Natural Eyes (smaller sclera so he looks calm & friendly, NOT wide-eyed!)
  [-0.054, 0.054].forEach((eyeX) => {
    const sclera = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.02, 12, 10)), matEyeWhite);
    sclera.scale.set(1.12, 0.96, 0.35);
    sclera.position.set(eyeX, 0.156, 0.128);
    headPivot.add(sclera);

    const iris = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.014, 12, 10)), matEyeDark);
    iris.scale.set(0.96, 1.06, 0.42);
    iris.position.set(eyeX, 0.156, 0.134);
    headPivot.add(iris);

    const gleam = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.0045, 6, 6)), matCatchlight);
    gleam.position.set(eyeX + 0.0045, 0.161, 0.14);
    headPivot.add(gleam);

    const brow = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.052, 0.013, 0.014, 3, 0.005)),
      matHairDark
    );
    brow.position.set(eyeX, 0.2, 0.128);
    brow.rotation.z = eyeX < 0 ? 0.06 : -0.06;
    headPivot.add(brow);
  });

  // Sleek John Wick / James Bond Black Polarized Sunglasses (Angular Wayfarer + Chrome Bridge)
  const matShadeFrame = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.24, metalness: 0.35 })
  );
  const matShadeLens = track.mat(
    new THREE.MeshStandardMaterial({
      color: 0x05070a,
      roughness: 0.05,
      metalness: 0.9,
      envMapIntensity: 2.35,
    })
  );
  const matShadeGlint = track.mat(
    new THREE.MeshBasicMaterial({
      color: 0xcbe6f8,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    })
  );
  const matChrome = track.mat(
    new THREE.MeshStandardMaterial({
      color: 0xd0d8e2,
      roughness: 0.2,
      metalness: 0.9,
      envMapIntensity: 2.2,
    })
  );

  // Angular sculpted black sunglasses lens silhouette (slightly swept outer corner!)
  const sunShape = new THREE.Shape();
  sunShape.moveTo(-0.044, 0.018);
  sunShape.quadraticCurveTo(0.0, 0.025, 0.046, 0.022);
  sunShape.quadraticCurveTo(0.05, 0.002, 0.042, -0.02);
  sunShape.quadraticCurveTo(0.004, -0.031, -0.034, -0.024);
  sunShape.quadraticCurveTo(-0.048, -0.01, -0.044, 0.018);
  sunShape.closePath();

  const sunRimGeo = track.geo(
    new THREE.ExtrudeGeometry(sunShape, {
      depth: 0.011,
      bevelEnabled: true,
      bevelThickness: 0.0035,
      bevelSize: 0.0045,
      bevelSegments: 2,
    })
  );
  const sunLensGeo = track.geo(new THREE.ShapeGeometry(sunShape, 12));

  [-1, 1].forEach((side) => {
    const gGrp = new THREE.Group();
    gGrp.position.set(side * 0.056, 0.16, 0.143);
    gGrp.rotation.y = side * -0.14;

    const frame = new THREE.Mesh(sunRimGeo, matShadeFrame);
    if (side === -1) frame.scale.x = -1;
    frame.position.z = -0.006;
    gGrp.add(frame);

    const lens = new THREE.Mesh(sunLensGeo, matShadeLens);
    if (side === -1) lens.scale.x = -1;
    lens.scale.multiplyScalar(0.92);
    lens.position.z = 0.009;
    gGrp.add(lens);

    // Subtle crisp diagonal specular glint across polarized black lens
    const glint = new THREE.Mesh(track.geo(new THREE.PlaneGeometry(0.014, 0.044)), matShadeGlint);
    glint.position.set(side * -0.012, 0.002, 0.0105);
    glint.rotation.z = -0.42;
    gGrp.add(glint);

    // Tiny brushed-chrome corner hinge rivet (classic Bond / Wick detail)
    const rivet = new THREE.Mesh(track.geo(new THREE.BoxGeometry(0.012, 0.004, 0.005)), matChrome);
    rivet.position.set(side * 0.044, 0.014, 0.009);
    gGrp.add(rivet);

    headPivot.add(gGrp);

    // Sleek matte-black temple arm wrapping cleanly to ear
    const temple = new THREE.Mesh(
      track.geo(new THREE.BoxGeometry(0.007, 0.0085, 0.15)),
      matShadeFrame
    );
    temple.position.set(side * 0.112, 0.172, 0.072);
    temple.rotation.y = side * 0.18;
    headPivot.add(temple);
  });

  // Sculpted straight black upper brow bar + slim chrome center bridge
  const browBar = new THREE.Mesh(
    track.geo(new THREE.BoxGeometry(0.195, 0.0075, 0.012)),
    matShadeFrame
  );
  browBar.position.set(0, 0.182, 0.149);
  headPivot.add(browBar);

  const bridge = new THREE.Mesh(
    track.geo(new THREE.BoxGeometry(0.028, 0.006, 0.01)),
    matChrome
  );
  bridge.position.set(0, 0.165, 0.148);
  headPivot.add(bridge);

  // Clean Sculpted Layered Hair — Raised Crown + Tapered Temple Fringe (No Beanie Line!)
  const hairCap = new THREE.Mesh(
    track.geo(new THREE.SphereGeometry(0.15, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.48)),
    matHair
  );
  hairCap.position.set(0, 0.214, -0.022);
  hairCap.scale.set(1.01, 0.96, 1.02);
  hairCap.castShadow = true;
  headPivot.add(hairCap);

  // Back/side crown hair (keeps front forehead open cleanly above brows!)
  const hairBack = new THREE.Mesh(
    track.geo(new THREE.SphereGeometry(0.142, 18, 14)),
    matHairDark
  );
  hairBack.position.set(0, 0.194, -0.068);
  hairBack.scale.set(1.0, 0.94, 0.72);
  hairBack.castShadow = true;
  headPivot.add(hairBack);

  const sweepGeo = track.geo(new RoundedBoxGeometry(0.082, 0.04, 0.11, 4, 0.02));
  const hairLocks: [number, number, number, number, number, number, number][] = [
    [-0.085, 0.264, 0.056, -0.22, -0.45, 0.36, 0.94],
    [-0.022, 0.286, 0.068, -0.26, -0.18, 0.24, 1.08],
    [0.048, 0.276, 0.058, -0.22, 0.28, -0.26, 0.98],
    [-0.036, 0.312, -0.012, 0.08, -0.18, 0.2, 1.18],
    [0.04, 0.308, -0.016, 0.06, 0.22, -0.18, 1.12],
    [-0.128, 0.212, 0.008, 0, 0, 0.1, 0.74],
    [0.128, 0.212, 0.008, 0, 0, -0.1, 0.74],
  ];
  hairLocks.forEach(([x, y, z, rx, ry, rz, sc], idx) => {
    const lk = new THREE.Mesh(sweepGeo, idx % 2 === 0 ? matHair : matHairDark);
    lk.position.set(x, y, z);
    lk.rotation.set(rx, ry, rz);
    lk.scale.setScalar(sc);
    lk.castShadow = true;
    headPivot.add(lk);
  });

  // Short neat sideburn / temple fade connecting hair naturally into ears
  [-0.132, 0.132].forEach((sx) => {
    const sb = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.028, 0.072, 0.052, 2, 0.012)),
      matHairDark
    );
    sb.position.set(sx, 0.18, -0.006);
    headPivot.add(sb);
  });

  // Relaxed Tailored Bomber Sleeves Positioned Cleanly Beside Hips With Visible Hands!
  const createArm = (offsetX: number) => {
    const side = offsetX < 0 ? -1 : 1;
    const shoulder = new THREE.Group();
    shoulder.position.set(offsetX, 1.18, 0);

    const upperSleeve = new THREE.Mesh(
      track.geo(new THREE.CapsuleGeometry(0.058, 0.19, 8, 16)),
      matJacket
    );
    upperSleeve.position.set(side * 0.016, -0.11, 0);
    upperSleeve.rotation.z = side * 0.1;
    upperSleeve.castShadow = true;
    shoulder.add(upperSleeve);

    if (side === -1) {
      const pkt = new THREE.Mesh(
        track.geo(new RoundedBoxGeometry(0.016, 0.062, 0.048, 2, 0.005)),
        matJacketRib
      );
      pkt.position.set(-0.045, -0.11, 0);
      shoulder.add(pkt);
    }

    const elbow = new THREE.Group();
    elbow.position.set(side * 0.028, -0.23, 0);
    shoulder.add(elbow);

    const lowerSleeve = new THREE.Mesh(
      track.geo(new THREE.CapsuleGeometry(0.049, 0.16, 8, 14)),
      matJacket
    );
    lowerSleeve.position.set(0, -0.092, 0);
    lowerSleeve.castShadow = true;
    elbow.add(lowerSleeve);

    const cuff = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.045, 0.041, 0.044, 14)),
      matJacketRib
    );
    cuff.position.y = -0.195;
    elbow.add(cuff);

    const palm = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.044, 0.072, 0.064, 3, 0.02)),
      matSkin
    );
    palm.position.set(0, -0.258, 0.006);
    palm.castShadow = true;
    elbow.add(palm);

    const thumb = new THREE.Mesh(
      track.geo(new THREE.CapsuleGeometry(0.013, 0.026, 4, 8)),
      matSkin
    );
    thumb.position.set(side * -0.022, -0.252, 0.034);
    thumb.rotation.x = 0.52;
    thumb.rotation.z = side * -0.25;
    elbow.add(thumb);

    bodyRoot.add(shoulder);
    return { shoulder, elbow };
  };

  const leftArm = createArm(-0.215);
  const rightArm = createArm(0.215);

  return { root, bodyRoot, headPivot, leftLeg, rightLeg, leftArm, rightArm };
}

/**
 * Sculpted Graceful Companion Phoenix ("Ignis / Byte Phoenix")
 * Crimson-ruby, fiery terracotta, and molten-gold feathered bird designed to harmonize
 * with the warm tungsten Orbital Observatory Deck & Persian rug.
 * Features articulated 2-stage foldable feathered wings, curved neck & head with royal
 * 3-plume crown crest, 5 flowing silk-ribbon tail feathers, perching golden talons,
 * glowing ash mound, and golden rebirth light pillar.
 */
/**
 * Generates a subtle velvet scalloped-plumage canvas texture for the torso & neck
 * so the body catches soft satin highlights instead of looking like glossy plastic.
 */
function createPlumageTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const base = ctx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, '#6e1410');
  base.addColorStop(0.5, '#9e1f16');
  base.addColorStop(1, '#c83418');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);

  // Subtle overlapping scalloped body-feather arcs
  const rows = 8;
  const cols = 6;
  const cw = w / cols;
  const rh = h / rows;
  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      const cx = (c + (r % 2 === 0 ? 0.5 : 0)) * cw;
      const cy = r * rh;
      const grad = ctx.createRadialGradient(cx, cy - rh * 0.1, 1, cx, cy, cw * 0.65);
      grad.addColorStop(0, 'rgba(255, 165, 65, 0.22)');
      grad.addColorStop(0.65, 'rgba(180, 38, 22, 0.08)');
      grad.addColorStop(1, 'rgba(55, 8, 8, 0.35)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, cw * 0.56, 0, Math.PI, false);
      ctx.closePath();
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

/**
 * Generates a painted crimson -> vermilion -> molten-amber -> ivory-gold flight feather texture
 * with delicate angled feather barbs and a luminous central rachis shaft.
 */
function createFeatherGradientTexture(mode: 'wing' | 'gold' | 'covert' = 'wing'): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // v=0 (bottom of canvas, base) -> v=1 (top of canvas, tip)
  const g = ctx.createLinearGradient(0, h, 0, 0);
  if (mode === 'covert') {
    g.addColorStop(0.0, '#4a0b0b');
    g.addColorStop(0.45, '#7e1712');
    g.addColorStop(0.78, '#b82a19');
    g.addColorStop(1.0, '#eb7220');
  } else if (mode === 'gold') {
    g.addColorStop(0.0, '#b52915');
    g.addColorStop(0.32, '#e35619');
    g.addColorStop(0.65, '#f7a828');
    g.addColorStop(0.88, '#ffd96e');
    g.addColorStop(1.0, '#fff4cc');
  } else {
    g.addColorStop(0.0, '#5a0e0e');
    g.addColorStop(0.26, '#9c1e16');
    g.addColorStop(0.55, '#dc491a');
    g.addColorStop(0.8, '#f59c24');
    g.addColorStop(0.95, '#ffdc78');
    g.addColorStop(1.0, '#fff3c4');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Subtle side-edge shading to define every overlapping blade cleanly
  const edge = ctx.createLinearGradient(0, 0, w, 0);
  edge.addColorStop(0.0, 'rgba(35, 4, 4, 0.42)');
  edge.addColorStop(0.18, 'rgba(0, 0, 0, 0.0)');
  edge.addColorStop(0.5, 'rgba(255, 240, 175, 0.14)');
  edge.addColorStop(0.82, 'rgba(0, 0, 0, 0.0)');
  edge.addColorStop(1.0, 'rgba(35, 4, 4, 0.42)');
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, w, h);

  // Fine radiating feather barbs
  ctx.strokeStyle = 'rgba(52, 8, 5, 0.22)';
  ctx.lineWidth = 1.25;
  for (let y = h - 4; y > 8; y -= 6.5) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(4, y - 14);
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(w - 4, y - 14);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 224, 128, 0.22)';
  ctx.lineWidth = 1.0;
  for (let y = h - 7; y > 10; y -= 9) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(12, y - 12);
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(w - 12, y - 12);
    ctx.stroke();
  }

  // Luminous golden central rachis shaft
  const sg = ctx.createLinearGradient(0, h, 0, 0);
  sg.addColorStop(0.0, '#c86018');
  sg.addColorStop(0.6, '#ffbd44');
  sg.addColorStop(1.0, '#fff5cc');
  ctx.strokeStyle = sg;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h);
  ctx.lineTo(w * 0.5, 6);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a rich painted royal Phoenix tail-plume texture featuring fine flame barbs
 * fading into a luminous concentric teardrop ocellus eye-spot near the tip (v=0.80..0.96).
 */
function createTailOcellusTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const g = ctx.createLinearGradient(0, h, 0, 0);
  g.addColorStop(0.0, '#6e1410');
  g.addColorStop(0.28, '#c22e19');
  g.addColorStop(0.62, '#ef7b1f');
  g.addColorStop(0.84, '#ffca4b');
  g.addColorStop(1.0, '#ffefb0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Diagonal silk-flame barbs along length
  ctx.strokeStyle = 'rgba(255, 232, 160, 0.25)';
  ctx.lineWidth = 1.2;
  for (let y = h - 4; y > 24; y -= 7) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(2, y - 16);
    ctx.moveTo(w * 0.5, y);
    ctx.lineTo(w - 2, y - 16);
    ctx.stroke();
  }

  // Painted multi-ring Phoenix ocellus eye-spot centered cleanly in the flared paddle tip
  const cx = w * 0.5;
  const cy = h * 0.145;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1.0, 1.38);

  const rings: [number, string][] = [
    [42, '#5a0e0e'],
    [34, '#c82d18'],
    [26, '#ffae2a'],
    [18, '#6e1010'],
    [11, '#ffd966'],
    [5.5, '#fff9de'],
  ];
  for (const [r, col] of rings) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Golden rachis running up the stem into the eye base
  ctx.strokeStyle = '#ffdb78';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h);
  ctx.lineTo(w * 0.5, h * 0.28);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Builds a sleek 3D cambered, gently arched, sharp-pointed sword-feather blade with a
 * subtle central V-keel ridge so lighting sculpts both vanes instead of looking like flat plastic.
 * Grows from y=0 (root) to y=length (pointed tip), arching softly in -Z with optional X curve.
 */
function createSculptedFeatherGeo(
  length = 0.36,
  maxHalfW = 0.044,
  arch = 0.028,
  sweepX = 0.018,
  segs = 10
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = t * length;
    const zCurve = -arch * t * t;
    const xCurve = sweepX * Math.pow(t, 1.85);
    // Natural graceful feather silhouette: swells early, stays sleek, tapers sharply to point
    const w = maxHalfW * Math.pow(Math.sin(Math.pow(t, 0.72) * Math.PI), 0.78);
    const keelZ = 0.0055 * (1 - t * 0.72);

    // 3 vertices per row: left vane, raised central rachis keel, right vane
    const leftW = w * 0.88;
    const rightW = w * 1.12;
    positions.push(xCurve - leftW, y, zCurve - 0.0015);
    uvs.push(0.0, t);
    positions.push(xCurve, y, zCurve + keelZ);
    uvs.push(0.5, t);
    positions.push(xCurve + rightW, y, zCurve - 0.0015);
    uvs.push(1.0, t);
  }

  for (let i = 0; i < segs; i++) {
    const r0 = i * 3;
    const r1 = (i + 1) * 3;
    indices.push(r0, r0 + 1, r1 + 1, r0, r1 + 1, r1);
    indices.push(r0 + 1, r0 + 2, r1 + 2, r0 + 1, r1 + 2, r1 + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a 3D V-folded undulating flame-silk ribbon plume along a Catmull-Rom curve with
 * clean UVs and cross-camber so the plume stays lush and catches highlights from ALL camera angles.
 */
function createCurvedPlumeRibbonGeo(
  points: THREE.Vector3[],
  widthFn: (t: number) => number,
  segs = 22,
  camber = 0.012,
  twist = 0.0
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const p = new THREE.Vector3();
  const tang = new THREE.Vector3();
  const side = new THREE.Vector3();
  const binorm = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve.getPointAt(t, p);
    curve.getTangentAt(t, tang).normalize();
    side.crossVectors(up, tang);
    if (side.lengthSq() < 0.001) side.set(1, 0, 0);
    else side.normalize();
    binorm.crossVectors(tang, side).normalize();

    // Optional gentle silk twist so ribbons reveal rich surface from side AND top cameras
    if (twist !== 0) {
      const a = twist * t;
      const cs = Math.cos(a);
      const sn = Math.sin(a);
      const sx = side.x * cs + binorm.x * sn;
      const sy = side.y * cs + binorm.y * sn;
      const sz = side.z * cs + binorm.z * sn;
      side.set(sx, sy, sz).normalize();
      binorm.crossVectors(tang, side).normalize();
    }

    const w = Math.max(0.001, widthFn(t));
    const ridge = camber * Math.sin(t * Math.PI * 0.92 + 0.15);

    positions.push(p.x - side.x * w, p.y - side.y * w, p.z - side.z * w);
    uvs.push(0.0, t);
    positions.push(p.x + binorm.x * ridge, p.y + binorm.y * ridge, p.z + binorm.z * ridge);
    uvs.push(0.5, t);
    positions.push(p.x + side.x * w, p.y + side.y * w, p.z + side.z * w);
    uvs.push(1.0, t);
  }

  for (let i = 0; i < segs; i++) {
    const r0 = i * 3;
    const r1 = (i + 1) * 3;
    indices.push(r0, r0 + 1, r1 + 1, r0, r1 + 1, r1);
    indices.push(r0 + 1, r0 + 2, r1 + 2, r0 + 1, r1 + 2, r1 + 1);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function buildPhoenix(track: Trackers): PhoenixRig {
  const root = new THREE.Group();
  root.position.set(1.25, 2.05, -0.5);
  root.scale.setScalar(1.1);

  const bodyRoll = new THREE.Group();
  root.add(bodyRoll);

  const bodyMeshGroup = new THREE.Group();
  bodyRoll.add(bodyMeshGroup);

  // Procedural velvet plumage & flame-barb textures
  const texPlumage = createPlumageTexture();
  const texFeatherWing = createFeatherGradientTexture('wing');
  const texFeatherGold = createFeatherGradientTexture('gold');
  const texFeatherCovert = createFeatherGradientTexture('covert');
  const texTailOcellus = createTailOcellusTexture();

  // Calibrated Royal Crimson / Vermilion / Molten-Gold Velvet-Satin Palette
  const matPlumage = track.mat(
    new THREE.MeshStandardMaterial({
      map: texPlumage,
      color: 0xffffff,
      emissive: 0x3b0904,
      emissiveIntensity: 0.4,
      roughness: 0.72,
      metalness: 0.08,
    })
  );
  const matRubyDeep = track.mat(
    new THREE.MeshStandardMaterial({
      color: 0x6f1410,
      emissive: 0x260504,
      emissiveIntensity: 0.35,
      roughness: 0.68,
      metalness: 0.08,
    })
  );
  const matCovertFeather = track.mat(
    new THREE.MeshStandardMaterial({
      map: texFeatherCovert,
      color: 0xffffff,
      emissive: 0x3f0a04,
      emissiveIntensity: 0.38,
      roughness: 0.56,
      metalness: 0.1,
      side: THREE.DoubleSide,
    })
  );
  const matWingFeather = track.mat(
    new THREE.MeshStandardMaterial({
      map: texFeatherWing,
      color: 0xffffff,
      emissive: 0x6e1e06,
      emissiveIntensity: 0.48,
      roughness: 0.48,
      metalness: 0.12,
      side: THREE.DoubleSide,
    })
  );
  const matGoldFeather = track.mat(
    new THREE.MeshStandardMaterial({
      map: texFeatherGold,
      color: 0xffffff,
      emissive: 0xa64e08,
      emissiveIntensity: 0.62,
      roughness: 0.4,
      metalness: 0.16,
      side: THREE.DoubleSide,
    })
  );
  const matTailOcellus = track.mat(
    new THREE.MeshStandardMaterial({
      map: texTailOcellus,
      color: 0xffffff,
      emissive: 0x8f3808,
      emissiveIntensity: 0.58,
      roughness: 0.42,
      metalness: 0.16,
      side: THREE.DoubleSide,
    })
  );
  const matGold = track.mat(
    new THREE.MeshStandardMaterial({
      color: 0xf7b238,
      emissive: 0xa8500a,
      emissiveIntensity: 0.58,
      roughness: 0.38,
      metalness: 0.32,
      envMapIntensity: 1.4,
    })
  );
  const matGoldBright = track.mat(
    new THREE.MeshStandardMaterial({
      color: 0xffe28a,
      emissive: 0xffa62e,
      emissiveIntensity: 0.78,
      roughness: 0.28,
      metalness: 0.24,
    })
  );
  const matBeakGold = track.mat(
    new THREE.MeshStandardMaterial({
      color: 0xe69f34,
      roughness: 0.28,
      metalness: 0.62,
      envMapIntensity: 1.8,
    })
  );
  const matKohl = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x1a0a06, roughness: 0.35, metalness: 0.2 })
  );
  const matEyeGlow = track.mat(new THREE.MeshBasicMaterial({ color: 0xfff2b2 }));
  const matEyeOuter = track.mat(new THREE.MeshBasicMaterial({ color: 0xffaa24 }));

  const emissiveMats = [
    matPlumage,
    matRubyDeep,
    matCovertFeather,
    matWingFeather,
    matGoldFeather,
    matTailOcellus,
    matGold,
    matGoldBright,
  ];

  // Shared 3D cambered sharp-pointed feather geometries (all UV-mapped!)
  const covertGeo = track.geo(createSculptedFeatherGeo(0.22, 0.044, 0.022, 0.0, 8));
  const bodyScaleGeo = track.geo(createSculptedFeatherGeo(0.14, 0.036, 0.016, 0.0, 7));
  const secondaryGeo = track.geo(createSculptedFeatherGeo(0.36, 0.056, 0.034, 0.022, 10));
  const primaryGeo = track.geo(createSculptedFeatherGeo(0.5, 0.05, 0.046, 0.038, 12));

  // =========================================================================
  // 1. SLEEK AERODYNAMIC FUSELAGE TORSO + FLUSH BREAST & DORSAL MANTLE SCALES
  // =========================================================================
  // Tapered teardrop bird hull along Z (sleek pointed rump -> full chest -> graceful neck base)
  const hullPts = [
    new THREE.Vector2(0.0, -0.22),
    new THREE.Vector2(0.036, -0.2),
    new THREE.Vector2(0.072, -0.14),
    new THREE.Vector2(0.104, -0.05),
    new THREE.Vector2(0.118, 0.05),
    new THREE.Vector2(0.108, 0.125),
    new THREE.Vector2(0.074, 0.185),
    new THREE.Vector2(0.0, 0.21),
  ];
  const torsoGeo = track.geo(new THREE.LatheGeometry(hullPts, 24));
  torsoGeo.rotateX(Math.PI / 2); // Orient axis along +Z (chest forward, rump backward)
  const torsoMesh = new THREE.Mesh(torsoGeo, matPlumage);
  torsoMesh.scale.set(0.9, 0.94, 1.0);
  torsoMesh.rotation.x = -0.16;
  torsoMesh.castShadow = true;
  bodyMeshGroup.add(torsoMesh);

  // Helper placing shingled breast/belly feathers strictly TANGENT & FLUSH along the torso!
  // Note: sculpted feather extends along +Y with convex face +Z; rotating X by (-PI/2 + pitch) points tip toward -Z!
  const addFlushFeather = (
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    pitch: number,
    yaw: number,
    roll: number,
    mat: THREE.Material
  ) => {
    const f = new THREE.Mesh(bodyScaleGeo, mat);
    f.scale.set(sx, sy, 1.0);
    f.position.set(x, y, z);
    f.rotation.order = 'YXZ';
    f.rotation.set(pitch, yaw, roll);
    bodyMeshGroup.add(f);
  };

  // Flush overlapping breast & keel plumage sweeping smoothly back & down along the chest & belly
  // Note: bodyScaleGeo tip is +Y, painted face is +Z, camber curves toward -Z.
  // In 'YXZ' order, roll = Math.PI flips tip to -Y while keeping face +Z; positive pitch then sweeps tip toward (-Z, -Y) & face toward (+Z, -Y)!
  const breastRows = [
    { y: 0.064, z: 0.15, count: 5, spanX: 0.052, pitch: 0.28, sy: 0.72, mat: matGoldFeather },
    { y: 0.022, z: 0.148, count: 5, spanX: 0.072, pitch: 0.56, sy: 0.86, mat: matWingFeather },
    { y: -0.028, z: 0.122, count: 5, spanX: 0.082, pitch: 0.92, sy: 0.92, mat: matGoldFeather },
    { y: -0.072, z: 0.068, count: 4, spanX: 0.066, pitch: 1.28, sy: 0.86, mat: matCovertFeather },
  ];
  for (const row of breastRows) {
    for (let i = 0; i < row.count; i++) {
      const u = row.count === 1 ? 0 : (i / (row.count - 1) - 0.5) * 2;
      const fx = u * row.spanX;
      const fz = row.z - Math.abs(u) * 0.044;
      const fy = row.y + Math.abs(u) * 0.014;
      // Tips hug tightly along curved belly hull with zero forward spikes!
      addFlushFeather(fx, fy, fz, 0.88, row.sy, row.pitch, u * 0.42, Math.PI, row.mat);
    }
  }

  // Shingled overlapping dorsal back mantle feathers down the spine (zero naked glossy egg back!)
  const backRows = [
    { y: 0.092, z: 0.1, count: 3, spanX: 0.044, pitch: -1.36, mat: matCovertFeather },
    { y: 0.098, z: 0.03, count: 5, spanX: 0.07, pitch: -1.42, mat: matCovertFeather },
    { y: 0.078, z: -0.055, count: 5, spanX: 0.066, pitch: -1.48, mat: matWingFeather },
    { y: 0.044, z: -0.135, count: 5, spanX: 0.054, pitch: -1.56, mat: matGoldFeather },
  ];
  for (const row of backRows) {
    for (let i = 0; i < row.count; i++) {
      const u = row.count === 1 ? 0 : (i / (row.count - 1) - 0.5) * 2;
      const fx = u * row.spanX;
      const fy = row.y - Math.abs(u) * 0.018;
      const fz = row.z - Math.abs(u) * 0.016;
      addFlushFeather(fx, fy, fz, 1.05, 0.96, row.pitch, u * 0.3, 0, row.mat);
    }
  }

  // =========================================================================
  // 2. GRACEFUL S-CURVED NECK + FLUSH GOLDEN THROAT BIB + NOBLE FALCON HEAD
  // =========================================================================
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.078, 0.145);
  bodyMeshGroup.add(neckPivot);

  const neckPts = [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 0.088, 0.048),
    new THREE.Vector3(0, 0.195, 0.024),
    new THREE.Vector3(0, 0.285, 0.064),
  ];
  const neckGeo = track.geo(createTaperedHornGeo(neckPts, 0.058, 0.036, 16, 16));
  const neckMesh = new THREE.Mesh(neckGeo, matPlumage);
  neckMesh.castShadow = true;
  neckPivot.add(neckMesh);

  // Flush overlapping golden throat chevron feathers hugging the exact front neck curve!
  const neckCurve = new THREE.CatmullRomCurve3(neckPts);
  const np = new THREE.Vector3();
  const nt = new THREE.Vector3();
  for (let i = 0; i < 6; i++) {
    const t = 0.08 + i * 0.135;
    neckCurve.getPointAt(t, np);
    neckCurve.getTangentAt(t, nt).normalize();
    // Exact radius formula matching createTaperedHornGeo (line 61)
    const rNeck = 0.058 * (1 - t) + 0.036 * t * (1 - t * 0.25);
    const throatPlume = new THREE.Mesh(bodyScaleGeo, i < 2 ? matGoldFeather : matGold);
    throatPlume.scale.set(0.66 - i * 0.045, 0.68 - i * 0.04, 0.85);
    // Tuck base cleanly on the neck surface; 'YXZ' roll=PI points tip down along tangent with zero floating!
    throatPlume.position.set(0, np.y + 0.012, np.z + rNeck * 0.96);
    throatPlume.rotation.order = 'YXZ';
    throatPlume.rotation.set(Math.atan2(nt.z, nt.y), 0, Math.PI);
    neckPivot.add(throatPlume);
  }

  // Swept dorsal nape collar plumes tucked snugly into back of neck
  for (let i = 0; i < 3; i++) {
    const u = i - 1;
    const nape = new THREE.Mesh(bodyScaleGeo, i === 1 ? matGoldFeather : matCovertFeather);
    nape.scale.set(0.56, 0.72, 0.9);
    nape.position.set(u * 0.02, 0.242, 0.008 - Math.abs(u) * 0.008);
    nape.rotation.order = 'YXZ';
    nape.rotation.set(-2.45, u * 0.2, 0);
    neckPivot.add(nape);
  }

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.292, 0.072);
  neckPivot.add(headGroup);

  // Sculpted Falcon / Phoenix Cranium (sleek aerodynamic noble oval)
  const cranium = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.06, 20, 16)), matPlumage);
  cranium.scale.set(0.82, 0.8, 1.36);
  cranium.castShadow = true;
  headGroup.add(cranium);

  // Sculpted brow ridge & swept-BACK cheek feather tufts (hugging jaw cleanly, NOT sticking sideways!)
  [-1, 1].forEach((side) => {
    const brow = new THREE.Mesh(
      track.geo(new RoundedBoxGeometry(0.02, 0.011, 0.068, 2, 0.005)),
      matRubyDeep
    );
    brow.position.set(side * 0.032, 0.025, 0.026);
    brow.rotation.set(0.2, side * -0.26, side * -0.22);
    headGroup.add(brow);

    // Dual windswept golden/crimson cheek plumes streaming backward tightly against jaw!
    for (let c = 0; c < 2; c++) {
      const ch = new THREE.Mesh(bodyScaleGeo, c === 0 ? matGoldFeather : matCovertFeather);
      ch.scale.set(0.4 - c * 0.05, 0.68 - c * 0.08, 0.9);
      ch.position.set(side * 0.035, 0.004 - c * 0.014, 0.006 - c * 0.012);
      ch.rotation.order = 'YXZ';
      ch.rotation.set(-1.74 + c * 0.12, side * 0.1, side * -0.42);
      headGroup.add(ch);
    }
  });

  // Noble Hooked Raptor Beak (Upper hooked mandible + slim lower mandible + cere collar)
  const cere = new THREE.Mesh(
    track.geo(new THREE.CylinderGeometry(0.022, 0.026, 0.018, 10)),
    matRubyDeep
  );
  cere.rotation.x = Math.PI / 2;
  cere.position.set(0, 0.004, 0.068);
  headGroup.add(cere);

  const upperBeak = track.geo(
    createTaperedHornGeo(
      [
        new THREE.Vector3(0, 0.006, 0.066),
        new THREE.Vector3(0, 0.004, 0.128),
        new THREE.Vector3(0, -0.028, 0.164),
      ],
      0.021,
      0.002,
      10,
      8
    )
  );
  headGroup.add(new THREE.Mesh(upperBeak, matBeakGold));

  const lowerBeak = track.geo(
    createTaperedHornGeo(
      [
        new THREE.Vector3(0, -0.011, 0.062),
        new THREE.Vector3(0, -0.016, 0.114),
        new THREE.Vector3(0, -0.021, 0.132),
      ],
      0.013,
      0.003,
      6,
      6
    )
  );
  headGroup.add(new THREE.Mesh(lowerBeak, matBeakGold));

  // Almond Noble Glowing Golden Eyes with Dark Kohl Rim (close smoothly in nap!)
  const eyes: THREE.Mesh[] = [];
  [-0.039, 0.039].forEach((ex) => {
    const kohl = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.017, 12, 10)), matKohl);
    kohl.scale.set(0.55, 0.72, 1.25);
    kohl.position.set(ex, 0.013, 0.034);
    kohl.rotation.y = ex < 0 ? -0.34 : 0.34;
    headGroup.add(kohl);

    const iris = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.0125, 10, 8)), matEyeOuter);
    iris.scale.set(0.52, 0.7, 1.15);
    iris.position.set(ex + (ex < 0 ? -0.005 : 0.005), 0.014, 0.039);
    iris.rotation.y = ex < 0 ? -0.34 : 0.34;
    headGroup.add(iris);

    const core = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.008, 8, 8)), matEyeGlow);
    core.scale.set(0.55, 0.78, 0.95);
    core.position.set(ex + (ex < 0 ? -0.007 : 0.007), 0.015, 0.042);
    headGroup.add(core);
    eyes.push(iris);
  });

  // Seamless Swept 5-Plume Royal Flame Crest (smoothly flared teardrop tips — zero lollipop sticks!)
  const crestBase = new THREE.Mesh(bodyScaleGeo, matGoldFeather);
  crestBase.scale.set(0.75, 0.65, 1.0);
  crestBase.position.set(0, 0.042, 0.012);
  crestBase.rotation.set(-2.05, 0, 0);
  headGroup.add(crestBase);

  [
    { x: 0, len: 0.34, rise: 0.145, spread: 0, maxW: 0.024, twist: 0, mat: matGoldFeather },
    { x: -0.012, len: 0.27, rise: 0.115, spread: -0.048, maxW: 0.019, twist: -0.25, mat: matGoldFeather },
    { x: 0.012, len: 0.27, rise: 0.115, spread: 0.048, maxW: 0.019, twist: 0.25, mat: matGoldFeather },
    { x: -0.022, len: 0.21, rise: 0.082, spread: -0.086, maxW: 0.016, twist: -0.35, mat: matWingFeather },
    { x: 0.022, len: 0.21, rise: 0.082, spread: 0.086, maxW: 0.016, twist: 0.35, mat: matWingFeather },
  ].forEach((cr) => {
    const pts = [
      new THREE.Vector3(cr.x, 0.042, 0.012),
      new THREE.Vector3(cr.x + cr.spread * 0.28, 0.092 + cr.rise * 0.48, -cr.len * 0.28),
      new THREE.Vector3(cr.x + cr.spread * 0.72, 0.078 + cr.rise * 0.78, -cr.len * 0.68),
      new THREE.Vector3(cr.x + cr.spread, 0.056 + cr.rise * 0.56, -cr.len),
    ];
    const crestRibbon = track.geo(
      createCurvedPlumeRibbonGeo(
        pts,
        (t) => {
          // Slender curving stem swelling organically into a royal flame-teardrop tip
          if (t < 0.65) return cr.maxW * (0.42 - 0.1 * (t / 0.65));
          const u = (t - 0.65) / 0.35;
          return cr.maxW * (0.32 + Math.pow(Math.sin(u * Math.PI), 0.7) * 0.98);
        },
        16,
        0.005,
        cr.twist
      )
    );
    headGroup.add(new THREE.Mesh(crestRibbon, cr.mat));
  });

  // =========================================================================
  // 3. SEAMLESS 3-TIER ANATOMICAL FEATHERED WINGS (Coverts Fully Hide Leading Spar!)
  // =========================================================================
  const createPhoenixWing = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.082, 0.058, 0.048);

    // Slimmer structural inner spar tucked cleanly BELOW/INSIDE the leading plumage!
    const innerSpar = new THREE.Mesh(
      track.geo(
        createTaperedHornGeo(
          [
            new THREE.Vector3(0, -0.008, -0.002),
            new THREE.Vector3(side * 0.14, 0.03, 0.008),
            new THREE.Vector3(side * 0.28, 0.054, -0.024),
          ],
          0.026,
          0.015,
          8,
          8
        )
      ),
      matRubyDeep
    );
    shoulder.add(innerSpar);

    // Tier 1: Marginal Leading-Edge Coverts wrapping gracefully OVER the bone ridge
    for (let k = 0; k < 7; k++) {
      const f = new THREE.Mesh(covertGeo, k < 4 ? matCovertFeather : matWingFeather);
      f.position.set(side * (0.01 + k * 0.042), 0.024 + k * 0.009, 0.02 - k * 0.005);
      f.rotation.order = 'YXZ';
      f.rotation.set(-1.58, side * (-0.34 - k * 0.095), 0);
      f.scale.set(0.95, 0.68 + k * 0.04, 1.0);
      shoulder.add(f);
    }

    // Tier 2: Greater Upper Coverts shingled cleanly behind the leading-edge row
    for (let k = 0; k < 6; k++) {
      const f = new THREE.Mesh(covertGeo, k < 2 ? matCovertFeather : matWingFeather);
      f.position.set(side * (0.02 + k * 0.046), 0.018 + k * 0.009, 0.002 - k * 0.006);
      f.rotation.order = 'YXZ';
      f.rotation.set(-1.55, side * (-0.28 - k * 0.1), 0);
      f.scale.set(1.08, 0.94 + k * 0.05, 1.0);
      shoulder.add(f);
    }

    // Tier 3: 8 Sweeping Cambered Secondary Flight Feathers (sharp pointed flame tips!)
    for (let i = 0; i < 8; i++) {
      const blade = new THREE.Mesh(
        secondaryGeo,
        i < 4 ? matWingFeather : matGoldFeather
      );
      if (side === 1) blade.scale.x = -1;
      blade.position.set(side * (0.018 + i * 0.036), 0.006 + i * 0.007, -0.004 - i * 0.005);
      blade.rotation.order = 'YXZ';
      blade.rotation.set(-1.54, side * (-0.24 - i * 0.095), 0);
      blade.scale.y = 0.88 + i * 0.06;
      blade.castShadow = true;
      shoulder.add(blade);
    }

    // Outer Articulated Wing Segment (graceful arched pinion + fanned pointed primaries!)
    const outer = new THREE.Group();
    outer.position.set(side * 0.28, 0.062, -0.024);
    shoulder.add(outer);

    // Slimmer outer pinion spar tucked underneath covert fan
    const outerSpar = new THREE.Mesh(
      track.geo(
        createTaperedHornGeo(
          [
            new THREE.Vector3(0, -0.008, 0),
            new THREE.Vector3(side * 0.18, 0.044, -0.032),
            new THREE.Vector3(side * 0.34, 0.062, -0.088),
          ],
          0.016,
          0.005,
          10,
          7
        )
      ),
      matRubyDeep
    );
    outer.add(outerSpar);

    // Outer leading-edge covert feathers fully concealing spar ridge
    for (let c = 0; c < 6; c++) {
      const f = new THREE.Mesh(covertGeo, c < 3 ? matWingFeather : matGoldFeather);
      f.position.set(side * (0.012 + c * 0.052), 0.018 + c * 0.011, 0.002 - c * 0.012);
      f.rotation.order = 'YXZ';
      f.rotation.set(-1.56, side * (-0.82 - c * 0.095), 0);
      f.scale.set(0.86 - c * 0.04, 0.68 + c * 0.04, 1.0);
      outer.add(f);
    }

    // 8 Long Sweeping Cambered Molten-Gold Primary Flight Feathers (iconic Phoenix silhouette!)
    for (let j = 0; j < 8; j++) {
      const t = j / 7;
      const blade = new THREE.Mesh(primaryGeo, j >= 3 ? matGoldFeather : matWingFeather);
      const sx = 0.96 - t * 0.2;
      blade.scale.set(side === 1 ? -sx : sx, 0.86 + Math.sin(t * Math.PI * 0.82) * 0.52, 1.0);
      blade.position.set(side * (0.012 + j * 0.046), 0.004 + t * 0.056, -0.008 - j * 0.014);
      blade.rotation.order = 'YXZ';
      blade.rotation.set(-1.54 + t * 0.08, side * (-0.74 - j * 0.115), side * (t * 0.08));
      blade.castShadow = true;
      outer.add(blade);
    }

    bodyMeshGroup.add(shoulder);
    return { shoulder, outer };
  };

  const wL = createPhoenixWing(-1);
  const wR = createPhoenixWing(1);

  // =========================================================================
  // 4. LAYERED TAIL FAN SKIRT + 5 BROAD V-FOLDED SILK RIBBONS WITH PAINTED OCELLI
  // =========================================================================
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.004, -0.185);
  bodyMeshGroup.add(tailPivot);

  // Base 7-feather plush overlapping tail fan skirt (hides rump seam & enriches silhouette!)
  for (let i = 0; i < 7; i++) {
    const u = (i / 6 - 0.5) * 2;
    const f = new THREE.Mesh(secondaryGeo, Math.abs(u) < 0.45 ? matGoldFeather : matWingFeather);
    f.scale.set(0.88, 0.96 - Math.abs(u) * 0.18, 1.0);
    f.position.set(u * 0.052, 0.01 - Math.abs(u) * 0.014, -0.01);
    f.rotation.order = 'YXZ';
    f.rotation.set(-1.62, u * 0.42, 0);
    tailPivot.add(f);
  }

  // 5 Flowing Undulating V-Folded Flame-Silk Ribbon Plumes (3 Royal Ocelli + 2 Flame Streamers!)
  const tailConfigs = [
    { x: 0, len: 1.02, sweepX: 0, waveY: 0.068, maxW: 0.068, twist: 0.25, ocellus: true, mat: matTailOcellus },
    { x: -0.032, len: 0.84, sweepX: -0.19, waveY: 0.038, maxW: 0.056, twist: -0.35, ocellus: true, mat: matTailOcellus },
    { x: 0.032, len: 0.84, sweepX: 0.19, waveY: 0.038, maxW: 0.056, twist: 0.35, ocellus: true, mat: matTailOcellus },
    { x: -0.056, len: 0.66, sweepX: -0.3, waveY: -0.012, maxW: 0.038, twist: -0.5, ocellus: false, mat: matGoldFeather },
    { x: 0.056, len: 0.66, sweepX: 0.3, waveY: -0.012, maxW: 0.038, twist: 0.5, ocellus: false, mat: matGoldFeather },
  ];

  const tailPlumes: THREE.Group[] = [];
  for (const cfg of tailConfigs) {
    const pGrp = new THREE.Group();
    const pts = [
      new THREE.Vector3(cfg.x, 0.008, 0),
      new THREE.Vector3(cfg.x + cfg.sweepX * 0.32, cfg.waveY + 0.04, -cfg.len * 0.34),
      new THREE.Vector3(cfg.x + cfg.sweepX * 0.78, -cfg.waveY * 0.58, -cfg.len * 0.7),
      new THREE.Vector3(cfg.x + cfg.sweepX, cfg.waveY * 0.52 - 0.015, -cfg.len),
    ];

    const ribbonGeo = track.geo(
      createCurvedPlumeRibbonGeo(
        pts,
        (t) => {
          if (cfg.ocellus) {
            // Lush flowing silk ribbon flaring cleanly into a broad royal peacock/phoenix teardrop paddle!
            if (t < 0.7) {
              return 0.018 + Math.sin(t * Math.PI * 1.1) * 0.014;
            }
            const u = (t - 0.7) / 0.3;
            return 0.024 + Math.sin(u * Math.PI) * cfg.maxW;
          }
          // Graceful sweeping flame-streamer feather tapering to a fine delicate point
          return cfg.maxW * (0.45 + 0.55 * Math.sin(Math.pow(t, 0.68) * Math.PI));
        },
        24,
        0.012,
        cfg.twist
      )
    );
    pGrp.add(new THREE.Mesh(ribbonGeo, cfg.mat));

    tailPivot.add(pGrp);
    tailPlumes.push(pGrp);
  }

  // =========================================================================
  // 5. FEATHERED DRUMSTICKS + SLEEK GOLDEN TARSUS + 4 HOOKED TALONS
  // =========================================================================
  const legsPivot = new THREE.Group();
  legsPivot.position.set(0, -0.092, -0.01);
  bodyMeshGroup.add(legsPivot);

  [-0.048, 0.048].forEach((lx) => {
    const thigh = new THREE.Mesh(track.geo(new THREE.SphereGeometry(0.034, 10, 10)), matRubyDeep);
    thigh.scale.set(0.82, 1.28, 0.92);
    thigh.position.set(lx, -0.015, 0);
    legsPivot.add(thigh);

    const leg = new THREE.Mesh(
      track.geo(new THREE.CylinderGeometry(0.01, 0.0075, 0.105, 8)),
      matBeakGold
    );
    leg.position.set(lx, -0.068, 0);
    legsPivot.add(leg);

    // 3 forward curved talons + 1 rear grip talon
    [-0.015, 0, 0.015].forEach((tx, tIdx) => {
      const toeGeo = track.geo(
        createTaperedHornGeo(
          [
            new THREE.Vector3(lx + tx * 0.4, -0.118, 0.004),
            new THREE.Vector3(lx + tx, -0.122, 0.028 + (tIdx === 1 ? 0.01 : 0)),
            new THREE.Vector3(lx + tx * 1.1, -0.138, 0.044 + (tIdx === 1 ? 0.012 : 0)),
          ],
          0.0055,
          0.0012,
          5,
          5
        )
      );
      legsPivot.add(new THREE.Mesh(toeGeo, matBeakGold));
    });
    const rearToe = new THREE.Mesh(
      track.geo(new THREE.ConeGeometry(0.005, 0.034, 5)),
      matBeakGold
    );
    rearToe.position.set(lx, -0.124, -0.018);
    rearToe.rotation.x = -Math.PI * 0.6;
    legsPivot.add(rearToe);
  });

  // Generous Click/Double-Tap Hitbox & Warm Glowing Ember Aura Light
  const hitbox = new THREE.Mesh(
    track.geo(new THREE.SphereGeometry(0.64, 12, 12)),
    track.mat(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))
  );
  root.add(hitbox);

  const auraLight = new THREE.PointLight(0xff8a2a, 0.95, 4.6);
  auraLight.position.set(0, 0.14, 0.05);
  root.add(auraLight);

  // =========================================================================
  // 6. SCULPTED VOLCANIC CHARCOAL ASH MOUND + GLOWING EMBER FISSURES
  // =========================================================================
  const ashPile = new THREE.Group();
  ashPile.visible = false;

  const matAsh = track.mat(
    new THREE.MeshStandardMaterial({ color: 0x333030, roughness: 0.97, metalness: 0.04 })
  );
  const ashCoalsMat = track.mat(
    new THREE.MeshBasicMaterial({ color: 0xff6a14, transparent: true, opacity: 0.92 })
  );

  for (let l = 0; l < 3; l++) {
    const mound = new THREE.Mesh(
      track.geo(new THREE.DodecahedronGeometry(0.24 - l * 0.055, 1)),
      matAsh
    );
    mound.position.set((l - 1) * 0.03, 0.025 + l * 0.022, (l % 2) * 0.02);
    mound.scale.set(1.38 - l * 0.1, 0.32, 1.18 - l * 0.1);
    ashPile.add(mound);
  }

  for (let c = 0; c < 9; c++) {
    const ang = (c / 9) * Math.PI * 2;
    const rad = 0.05 + (c % 3) * 0.072;
    const coal = new THREE.Mesh(
      track.geo(new THREE.DodecahedronGeometry(0.022 + (c % 2) * 0.009, 0)),
      ashCoalsMat
    );
    coal.position.set(Math.cos(ang) * rad, 0.058 + (c % 2) * 0.014, Math.sin(ang) * rad);
    ashPile.add(coal);
  }

  const rebirthBeamMat = track.mat(
    new THREE.MeshBasicMaterial({
      color: 0xffcb5c,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const rebirthBeam = new THREE.Mesh(
    track.geo(new THREE.CylinderGeometry(0.14, 0.34, 3.2, 18, 1, true)),
    rebirthBeamMat
  );
  rebirthBeam.position.y = 1.6;
  ashPile.add(rebirthBeam);

  return {
    root,
    bodyRoll,
    bodyMeshGroup,
    neckPivot,
    headGroup,
    eyes,
    leftWing: wL.shoulder,
    rightWing: wR.shoulder,
    leftWingOuter: wL.outer,
    rightWingOuter: wR.outer,
    tailPivot,
    tailPlumes,
    legsPivot,
    hitbox,
    auraLight,
    emissiveMats,
    ashPile,
    ashCoalsMat,
    rebirthBeam,
    rebirthBeamMat,
  };
}
