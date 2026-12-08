import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Exercise3DId,
  MuscleGroupKey,
  VariationLevel,
} from '../types/workout';
import { CameraPreset, EXERCISES_3D_MAP } from '../data/animations3d';

interface ThreeExerciseStageProps {
  exerciseId: Exercise3DId;
  variation: VariationLevel;
  isPlaying: boolean;
  speed: number; // 0.25 | 0.5 | 1 | 1.5
  loop: boolean;
  highlightMuscles: boolean;
  cameraPreset: CameraPreset;
  autoRotate: boolean;
  scrubProgress?: number | null; // 0..1 when manually scrubbed
  replaySignal?: number; // increment to restart from 0
  onProgress?: (progress01: number, repCount: number) => void;
  onCompleteSingleRep?: () => void;
  className?: string;
}

const CAMERA_COORDS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  angle: { pos: [2.45, 1.85, 2.75], target: [0, 0.85, 0] },
  front: { pos: [0, 1.45, 3.55], target: [0, 0.88, 0] },
  side: { pos: [3.5, 1.35, 0.08], target: [0, 0.82, 0] },
  back: { pos: [0, 1.55, -3.55], target: [0, 0.88, 0] },
};

const FLOOR_CAMERA_OVERRIDES: Partial<
  Record<Exercise3DId, { targetY: number; distScale: number }>
> = {
  'push-ups': { targetY: 0.42, distScale: 0.86 },
  'sit-ups': { targetY: 0.42, distScale: 0.86 },
  plank: { targetY: 0.36, distScale: 0.84 },
  'mountain-climbers': { targetY: 0.42, distScale: 0.86 },
  'bench-press': { targetY: 0.78, distScale: 0.96 },
  'lat-pulldown': { targetY: 1.15, distScale: 1.14 },
  'leg-press': { targetY: 0.88, distScale: 1.12 },
  'cable-triceps-pushdown': { targetY: 1.1, distScale: 1.05 },
  deadlift: { targetY: 0.82, distScale: 0.98 },
};

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface LimbRig {
  upper: THREE.Group;
  lower: THREE.Group;
  end: THREE.Group;
}

interface HumanRig {
  root: THREE.Group;
  pelvis: THREE.Group;
  spine: THREE.Group;
  chest: THREE.Group;
  neck: THREE.Group;
  leftArm: LimbRig;
  rightArm: LimbRig;
  leftLeg: LimbRig;
  rightLeg: LimbRig;
  leftHandSocket: THREE.Group;
  rightHandSocket: THREE.Group;
  muscleMaterials: Record<MuscleGroupKey, THREE.MeshStandardMaterial>;
}

interface EquipmentPropsRig {
  group: THREE.Group;
  mat: THREE.Group;
  benchStation: THREE.Group;
  benchBarbell: THREE.Group;
  deadliftBarbell: THREE.Group;
  leftDumbbell: THREE.Group;
  rightDumbbell: THREE.Group;
  latTower: THREE.Group;
  latBar: THREE.Group;
  latCable: THREE.Mesh;
  legPressStation: THREE.Group;
  legPressSled: THREE.Group;
  tricepTower: THREE.Group;
  tricepBar: THREE.Group;
  tricepCable: THREE.Mesh;
}

function makeCapsule(
  r: number,
  len: number,
  mat: THREE.Material,
  castShadow = true
) {
  const geo = new THREE.CapsuleGeometry(r, len, 8, 16);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

function createMuscleMaterial(baseColor: number) {
  return new THREE.MeshStandardMaterial({
    color: baseColor,
    roughness: 0.52,
    metalness: 0.08,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 0,
  });
}

function buildHumanRig(): HumanRig {
  const root = new THREE.Group();

  // Distinct athletic studio PBR materials (skin, compression top, shorts, shoes, hair, joints)
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc68b67,
    roughness: 0.58,
    metalness: 0.02,
  });
  const shirtMat = new THREE.MeshStandardMaterial({
    color: 0x1b2944,
    roughness: 0.78,
    metalness: 0.05,
  });
  const shortsMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.82,
    metalness: 0.04,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.42,
    metalness: 0.1,
  });
  const shoeAccentMat = new THREE.MeshStandardMaterial({
    color: 0x1d6bff,
    roughness: 0.35,
    metalness: 0.18,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x11151f,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Sculpted highlightable muscle materials
  const muscleMaterials: Record<MuscleGroupKey, THREE.MeshStandardMaterial> = {
    chest: createMuscleMaterial(0x243658),
    abs: createMuscleMaterial(0x213252),
    shoulders: createMuscleMaterial(0x26395c),
    biceps: createMuscleMaterial(0xba805d),
    triceps: createMuscleMaterial(0xb47a58),
    back: createMuscleMaterial(0x223354),
    glutes: createMuscleMaterial(0x162238),
    quads: createMuscleMaterial(0xb87e5c),
    hamstrings: createMuscleMaterial(0xb07655),
    calves: createMuscleMaterial(0xb57b59),
  };

  // Pelvis / Hips root (~0.94m height when standing)
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.94, 0);
  root.add(pelvis);

  const pelvisMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.16, 0.2),
    shortsMat
  );
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  pelvis.add(pelvisMesh);

  // Waistband accent
  const bandMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.33, 0.032, 0.208),
    shoeAccentMat
  );
  bandMesh.position.y = 0.072;
  pelvis.add(bandMesh);

  // Sculpted Glutes (highlightable)
  for (const side of [-1, 1]) {
    const glute = new THREE.Mesh(
      new THREE.SphereGeometry(0.088, 14, 12),
      muscleMaterials.glutes
    );
    glute.scale.set(0.95, 1.0, 0.78);
    glute.position.set(side * 0.078, -0.02, -0.072);
    glute.castShadow = true;
    pelvis.add(glute);
  }

  // Lower Spine & Abs
  const spine = new THREE.Group();
  spine.position.set(0, 0.08, 0);
  pelvis.add(spine);

  const waistCore = new THREE.Mesh(
    new THREE.CylinderGeometry(0.145, 0.14, 0.23, 16),
    shirtMat
  );
  waistCore.scale.set(1.08, 1, 0.7);
  waistCore.position.y = 0.115;
  waistCore.castShadow = true;
  spine.add(waistCore);

  // 6-pack sculpted abdominal blocks (highlightable)
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1]) {
      const abPad = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.033, 0.025, 6, 10),
        muscleMaterials.abs
      );
      abPad.scale.set(1.15, 0.9, 0.55);
      abPad.position.set(side * 0.044, 0.055 + row * 0.068, 0.095);
      spine.add(abPad);
    }
  }

  // Lower back erectors (part of back highlight)
  for (const side of [-1, 1]) {
    const erector = makeCapsule(0.036, 0.12, muscleMaterials.back, false);
    erector.scale.set(0.9, 1, 0.55);
    erector.position.set(side * 0.052, 0.11, -0.088);
    spine.add(erector);
  }

  // Upper Chest / Ribcage
  const chest = new THREE.Group();
  chest.position.set(0, 0.22, 0);
  spine.add(chest);

  const ribcage = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.148, 0.27, 18),
    shirtMat
  );
  ribcage.scale.set(1.12, 1, 0.66);
  ribcage.position.y = 0.135;
  ribcage.castShadow = true;
  chest.add(ribcage);

  // Sculpted Pectorals (highlightable chest plates)
  for (const side of [-1, 1]) {
    const pec = new THREE.Mesh(
      new THREE.SphereGeometry(0.092, 16, 12),
      muscleMaterials.chest
    );
    pec.scale.set(1.05, 0.78, 0.45);
    pec.position.set(side * 0.082, 0.175, 0.105);
    chest.add(pec);
  }

  // Sculpted Lats & Upper Back (highlightable)
  for (const side of [-1, 1]) {
    const lat = new THREE.Mesh(
      new THREE.SphereGeometry(0.105, 14, 12),
      muscleMaterials.back
    );
    lat.scale.set(0.95, 1.25, 0.45);
    lat.position.set(side * 0.105, 0.15, -0.096);
    lat.rotation.z = side * -0.18;
    chest.add(lat);
  }
  const traps = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.08, 0.12),
    muscleMaterials.back
  );
  traps.position.set(0, 0.26, -0.035);
  chest.add(traps);

  // Neck & Head
  const neck = new THREE.Group();
  neck.position.set(0, 0.275, 0);
  chest.add(neck);

  const neckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.052, 0.06, 0.09, 14),
    skinMat
  );
  neckMesh.position.y = 0.04;
  neckMesh.castShadow = true;
  neck.add(neckMesh);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.108, 18, 16),
    skinMat
  );
  head.scale.set(0.9, 1.06, 0.96);
  head.position.set(0, 0.17, 0.01);
  head.castShadow = true;
  neck.add(head);

  // Sculpted jaw & nose ridge for clear facing read from any 360 angle
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.018, 0.04, 8),
    skinMat
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.165, 0.112);
  neck.add(nose);

  // Athletic cropped hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.111, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hair.scale.set(0.92, 1.02, 0.98);
  hair.position.set(0, 0.184, 0.002);
  hair.rotation.x = -0.18;
  neck.add(hair);

  // Helper to build articulated Arm
  const buildArm = (side: -1 | 1): { rig: LimbRig; socket: THREE.Group } => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.235, 0.235, 0);
    chest.add(upper);

    // Deltoid shoulder cap (highlightable)
    const delt = new THREE.Mesh(
      new THREE.SphereGeometry(0.072, 14, 12),
      muscleMaterials.shoulders
    );
    delt.scale.set(1.02, 1.08, 0.96);
    delt.castShadow = true;
    upper.add(delt);

    // Core humerus shaft
    const upperShaft = makeCapsule(0.046, 0.19, skinMat);
    upperShaft.position.y = -0.14;
    upper.add(upperShaft);

    // Bicep belly (front, highlightable)
    const bicep = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.11, 6, 12),
      muscleMaterials.biceps
    );
    bicep.scale.set(0.92, 1, 0.72);
    bicep.position.set(0, -0.135, 0.026);
    upper.add(bicep);

    // Tricep horseshoe (back, highlightable)
    const tricep = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.036, 0.115, 6, 12),
      muscleMaterials.triceps
    );
    tricep.scale.set(0.92, 1, 0.72);
    tricep.position.set(0, -0.135, -0.026);
    upper.add(tricep);

    const lower = new THREE.Group();
    lower.position.set(0, -0.28, 0);
    upper.add(lower);

    const elbowCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.041, 10, 10),
      skinMat
    );
    lower.add(elbowCap);

    const forearm = makeCapsule(0.037, 0.19, skinMat);
    forearm.position.y = -0.13;
    lower.add(forearm);

    const end = new THREE.Group();
    end.position.set(0, -0.26, 0);
    lower.add(end);

    const hand = new THREE.Mesh(
      new THREE.BoxGeometry(0.055, 0.08, 0.035),
      skinMat
    );
    hand.position.y = -0.032;
    hand.castShadow = true;
    end.add(hand);

    const socket = new THREE.Group();
    socket.position.set(0, -0.045, 0.01);
    end.add(socket);

    return { rig: { upper, lower, end }, socket };
  };

  const leftA = buildArm(-1);
  const rightA = buildArm(1);

  // Helper to build articulated Leg
  const buildLeg = (side: -1 | 1): LimbRig => {
    const upper = new THREE.Group();
    upper.position.set(side * 0.105, -0.06, 0);
    pelvis.add(upper);

    // Upper shorts sleeve
    const shortLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.072, 0.18, 14),
      shortsMat
    );
    shortLeg.position.y = -0.09;
    shortLeg.castShadow = true;
    upper.add(shortLeg);

    // Thigh core
    const thigh = makeCapsule(0.064, 0.27, skinMat);
    thigh.position.y = -0.22;
    upper.add(thigh);

    // Sculpted Quadricep (front thigh, highlightable)
    const quad = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.052, 0.18, 8, 12),
      muscleMaterials.quads
    );
    quad.scale.set(0.95, 1, 0.68);
    quad.position.set(0, -0.21, 0.038);
    upper.add(quad);

    // Sculpted Hamstring (rear thigh, highlightable)
    const ham = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.048, 0.18, 8, 12),
      muscleMaterials.hamstrings
    );
    ham.scale.set(0.92, 1, 0.68);
    ham.position.set(0, -0.21, -0.036);
    upper.add(ham);

    const lower = new THREE.Group();
    lower.position.set(0, -0.42, 0);
    upper.add(lower);

    const kneeCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.056, 12, 10),
      skinMat
    );
    lower.add(kneeCap);

    const shin = makeCapsule(0.046, 0.29, skinMat);
    shin.position.y = -0.2;
    lower.add(shin);

    // Sculpted Calf (rear lower leg, highlightable)
    const calf = new THREE.Mesh(
      new THREE.SphereGeometry(0.052, 12, 10),
      muscleMaterials.calves
    );
    calf.scale.set(0.86, 1.75, 0.78);
    calf.position.set(0, -0.145, -0.028);
    lower.add(calf);

    const end = new THREE.Group();
    end.position.set(0, -0.4, 0);
    lower.add(end);

    // Athletic Sneaker (multi-part: upper + accent stripe + sole)
    const shoeUpper = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.058, 0.21),
      shoeMat
    );
    shoeUpper.position.set(0, -0.026, 0.048);
    shoeUpper.castShadow = true;
    shoeUpper.receiveShadow = true;
    end.add(shoeUpper);

    const shoeSole = new THREE.Mesh(
      new THREE.BoxGeometry(0.102, 0.022, 0.22),
      shoeAccentMat
    );
    shoeSole.position.set(0, -0.052, 0.048);
    end.add(shoeSole);

    return { upper, lower, end };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  return {
    root,
    pelvis,
    spine,
    chest,
    neck,
    leftArm: leftA.rig,
    rightArm: rightA.rig,
    leftLeg,
    rightLeg,
    leftHandSocket: leftA.socket,
    rightHandSocket: rightA.socket,
    muscleMaterials,
  };
}

function buildDumbbell(): THREE.Group {
  const g = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({
    color: 0xd8dee9,
    metalness: 0.9,
    roughness: 0.2,
  });
  const rubber = new THREE.MeshStandardMaterial({
    color: 0x161c28,
    metalness: 0.15,
    roughness: 0.72,
  });
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.14, 12),
    chrome
  );
  handle.rotation.z = Math.PI / 2;
  g.add(handle);

  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(
      new THREE.CylinderGeometry(0.056, 0.056, 0.06, 6),
      rubber
    );
    head.rotation.z = Math.PI / 2;
    head.position.x = side * 0.092;
    head.castShadow = true;
    g.add(head);
  }
  return g;
}

function buildBarbell(plateRadius: number, barLength = 1.85): THREE.Group {
  const g = new THREE.Group();
  const chrome = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.18,
  });
  const rubber = new THREE.MeshStandardMaterial({
    color: 0x151b26,
    metalness: 0.12,
    roughness: 0.74,
  });
  const rim = new THREE.MeshStandardMaterial({
    color: 0xff6b1a,
    metalness: 0.2,
    roughness: 0.45,
  });

  const bar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, barLength, 14),
    chrome
  );
  bar.rotation.z = Math.PI / 2;
  bar.castShadow = true;
  g.add(bar);

  for (const side of [-1, 1]) {
    const p1 = new THREE.Mesh(
      new THREE.CylinderGeometry(plateRadius, plateRadius, 0.048, 24),
      rubber
    );
    p1.rotation.z = Math.PI / 2;
    p1.position.x = side * (barLength * 0.34);
    p1.castShadow = true;
    g.add(p1);

    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(plateRadius * 0.72, 0.008, 8, 24),
      rim
    );
    stripe.rotation.y = Math.PI / 2;
    stripe.position.x = side * (barLength * 0.34 + 0.025);
    g.add(stripe);

    const p2 = new THREE.Mesh(
      new THREE.CylinderGeometry(plateRadius * 0.82, plateRadius * 0.82, 0.036, 22),
      rubber
    );
    p2.rotation.z = Math.PI / 2;
    p2.position.x = side * (barLength * 0.39);
    p2.castShadow = true;
    g.add(p2);

    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.028, 0.03, 12),
      chrome
    );
    collar.rotation.z = Math.PI / 2;
    collar.position.x = side * (barLength * 0.43);
    g.add(collar);
  }
  return g;
}

function buildEquipmentProps(human: HumanRig): EquipmentPropsRig {
  const group = new THREE.Group();

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x2a3548,
    metalness: 0.78,
    roughness: 0.32,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.92,
    roughness: 0.16,
  });
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.05,
    roughness: 0.78,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x1d6bff,
    metalness: 0.25,
    roughness: 0.4,
  });

  // 1. Yoga / Exercise Mat
  const mat = new THREE.Group();
  const matPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.022, 2.05),
    new THREE.MeshStandardMaterial({
      color: 0x162b4f,
      roughness: 0.88,
      metalness: 0.02,
    })
  );
  matPad.position.y = 0.011;
  matPad.receiveShadow = true;
  mat.add(matPad);
  const matTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.97, 0.01, 2.07),
    accentMat
  );
  matTrim.position.y = 0.005;
  mat.add(matTrim);
  group.add(mat);

  // 2. Flat Bench Press Station + Rack + Barbell
  const benchStation = new THREE.Group();
  const benchPad = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.09, 1.32),
    padMat
  );
  benchPad.position.set(0, 0.48, 0);
  benchPad.castShadow = true;
  benchPad.receiveShadow = true;
  benchStation.add(benchPad);

  const benchBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.07, 1.15),
    steelMat
  );
  benchBeam.position.set(0, 0.4, 0);
  benchStation.add(benchBeam);

  for (const z of [-0.46, 0.46]) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.42, 0.07),
      steelMat
    );
    leg.position.set(0, 0.21, z);
    benchStation.add(leg);

    const foot = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.04, 0.08),
      steelMat
    );
    foot.position.set(0, 0.02, z);
    benchStation.add(foot);
  }
  for (const x of [-0.52, 0.52]) {
    const upright = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 1.25, 0.06),
      steelMat
    );
    upright.position.set(x, 0.625, -0.46);
    upright.castShadow = true;
    benchStation.add(upright);
  }
  const benchBarbell = buildBarbell(0.2, 1.85);
  benchBarbell.position.set(0, 0.92, -0.15);
  benchStation.add(benchBarbell);
  group.add(benchStation);

  // 3. Deadlift Olympic Barbell
  const deadliftBarbell = buildBarbell(0.225, 2.0);
  deadliftBarbell.position.set(0, 0.225, 0.22);
  group.add(deadliftBarbell);

  // 4. Dumbbells attached to hand sockets
  const leftDumbbell = buildDumbbell();
  const rightDumbbell = buildDumbbell();
  human.leftHandSocket.add(leftDumbbell);
  human.rightHandSocket.add(rightDumbbell);

  // 5. Lat Pulldown Cable Tower
  const latTower = new THREE.Group();
  const latCol = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.35, 0.14),
    steelMat
  );
  latCol.position.set(0, 1.175, 0.62);
  latCol.castShadow = true;
  latTower.add(latCol);

  const stack = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.85, 0.22),
    padMat
  );
  stack.position.set(0, 0.52, 0.62);
  latTower.add(stack);

  const topBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.1, 0.88),
    steelMat
  );
  topBeam.position.set(0, 2.3, 0.26);
  latTower.add(topBeam);

  const pulley = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.03, 18),
    accentMat
  );
  pulley.rotation.z = Math.PI / 2;
  pulley.position.set(0, 2.22, -0.05);
  latTower.add(pulley);

  const latSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.38, 0.08, 0.42),
    padMat
  );
  latSeat.position.set(0, 0.48, -0.08);
  latTower.add(latSeat);

  const seatPost = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.48, 0.08),
    steelMat
  );
  seatPost.position.set(0, 0.24, -0.08);
  latTower.add(seatPost);

  const roller = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.46, 14),
    padMat
  );
  roller.rotation.z = Math.PI / 2;
  roller.position.set(0, 0.68, 0.18);
  latTower.add(roller);

  const latBar = new THREE.Group();
  const latBarMain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 1.12, 12),
    chromeMat
  );
  latBarMain.rotation.z = Math.PI / 2;
  latBar.add(latBarMain);
  latBar.position.set(0, 1.85, -0.02);
  latTower.add(latBar);

  const latCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 1, 8),
    chromeMat
  );
  latTower.add(latCable);
  group.add(latTower);

  // 6. 45° Leg Press Station
  const legPressStation = new THREE.Group();
  const baseFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.07, 1.75),
    steelMat
  );
  baseFrame.position.set(0, 0.035, 0.1);
  legPressStation.add(baseFrame);

  const backrest = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.85, 0.09),
    padMat
  );
  backrest.position.set(0, 0.56, -0.45);
  backrest.rotation.x = -0.68;
  backrest.castShadow = true;
  legPressStation.add(backrest);

  const seatBottom = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.09, 0.36),
    padMat
  );
  seatBottom.position.set(0, 0.28, -0.1);
  legPressStation.add(seatBottom);

  for (const x of [-0.32, 0.32]) {
    const rail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 1.65, 12),
      chromeMat
    );
    rail.position.set(x, 0.9, 0.55);
    rail.rotation.x = 0.78;
    legPressStation.add(rail);
  }

  const legPressSled = new THREE.Group();
  const footPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.54, 0.05),
    steelMat
  );
  footPlate.rotation.x = -0.78;
  footPlate.castShadow = true;
  legPressSled.add(footPlate);

  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.05, 22),
      padMat
    );
    plate.rotation.z = Math.PI / 2;
    plate.position.set(side * 0.44, 0.12, 0.12);
    legPressSled.add(plate);
  }
  legPressSled.position.set(0, 0.95, 0.62);
  legPressStation.add(legPressSled);
  group.add(legPressStation);

  // 7. High Cable Triceps Pushdown Tower
  const tricepTower = new THREE.Group();
  const tCol = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 2.25, 0.14),
    steelMat
  );
  tCol.position.set(0, 1.125, 0.72);
  tCol.castShadow = true;
  tricepTower.add(tCol);

  const tStack = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.85, 0.2),
    padMat
  );
  tStack.position.set(0, 0.5, 0.72);
  tricepTower.add(tStack);

  const tArm = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.08, 0.44),
    steelMat
  );
  tArm.position.set(0, 2.18, 0.52);
  tricepTower.add(tArm);

  const tricepBar = new THREE.Group();
  const vLeft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.24, 10),
    chromeMat
  );
  vLeft.rotation.z = 1.15;
  vLeft.position.set(-0.1, -0.04, 0);
  tricepBar.add(vLeft);
  const vRight = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.24, 10),
    chromeMat
  );
  vRight.rotation.z = -1.15;
  vRight.position.set(0.1, -0.04, 0);
  tricepBar.add(vRight);
  tricepTower.add(tricepBar);

  const tricepCable = new THREE.Mesh(
    new THREE.CylinderGeometry(0.005, 0.005, 1, 8),
    chromeMat
  );
  tricepTower.add(tricepCable);
  group.add(tricepTower);

  return {
    group,
    mat,
    benchStation,
    benchBarbell,
    deadliftBarbell,
    leftDumbbell,
    rightDumbbell,
    latTower,
    latBar,
    latCable,
    legPressStation,
    legPressSled,
    tricepTower,
    tricepBar,
    tricepCable,
  };
}

function resetPose(h: HumanRig) {
  h.root.position.set(0, 0, 0);
  h.root.rotation.set(0, 0, 0);
  h.pelvis.position.set(0, 0.94, 0);
  h.pelvis.rotation.set(0, 0, 0);
  h.spine.rotation.set(0, 0, 0);
  h.chest.rotation.set(0, 0, 0);
  h.neck.rotation.set(0, 0, 0);
  for (const limb of [h.leftArm, h.rightArm, h.leftLeg, h.rightLeg]) {
    limb.upper.rotation.set(0, 0, 0);
    limb.lower.rotation.set(0, 0, 0);
    limb.end.rotation.set(0, 0, 0);
  }
}

function hideAllProps(p: EquipmentPropsRig) {
  p.mat.visible = false;
  p.benchStation.visible = false;
  p.deadliftBarbell.visible = false;
  p.leftDumbbell.visible = false;
  p.rightDumbbell.visible = false;
  p.latTower.visible = false;
  p.legPressStation.visible = false;
  p.tricepTower.visible = false;
}

/** Smooth 0 -> 1 -> 0 wave with optional peak contraction pause */
function repWave(u: number, holdPeak = false): number {
  const s = 0.5 - 0.5 * Math.cos(u * Math.PI * 2);
  if (!holdPeak) return s;
  return Math.min(1, Math.pow(s, 0.72) * 1.06);
}

/** Updates cylinder cable mesh connecting two 3D points inside same parent */
function stretchCable(
  mesh: THREE.Mesh,
  ax: number,
  ay: number,
  az: number,
  bx: number,
  by: number,
  bz: number
) {
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const len = Math.max(0.05, Math.hypot(dx, dy, dz));
  mesh.position.set((ax + bx) * 0.5, (ay + by) * 0.5, (az + bz) * 0.5);
  mesh.scale.set(1, len, 1);
  const dir = new THREE.Vector3(dx, dy, dz).normalize();
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
}

/** Applies anatomically accurate biomechanics for all 14 exercises + variations */
function applyExercisePose(
  id: Exercise3DId,
  variation: VariationLevel,
  u: number, // 0..1
  h: HumanRig,
  p: EquipmentPropsRig
): number {
  resetPose(h);
  hideAllProps(p);

  const w = repWave(u, variation === 'advanced');
  const depthScale =
    variation === 'beginner' ? 0.65 : variation === 'advanced' ? 1.15 : 1.0;

  switch (id) {
    // -----------------------------------------------------------------------
    // 1. PUSH-UPS (Home)
    // -----------------------------------------------------------------------
    case 'push-ups': {
      p.mat.visible = true;
      const isKnee = variation === 'beginner';
      const pitch = 1.12 + w * 0.34 * depthScale;
      h.root.position.set(0, 0.04, 0);
      h.pelvis.position.set(0, isKnee ? 0.25 - w * 0.08 : 0.42 - w * 0.24, -0.2);
      h.pelvis.rotation.x = pitch;
      h.spine.rotation.x = -0.04;
      h.neck.rotation.x = -0.65;

      if (isKnee) {
        h.leftLeg.upper.rotation.x = -0.15;
        h.rightLeg.upper.rotation.x = -0.15;
        h.leftLeg.lower.rotation.x = 1.45;
        h.rightLeg.lower.rotation.x = 1.45;
      } else {
        h.leftLeg.end.rotation.x = -0.9;
        h.rightLeg.end.rotation.x = -0.9;
      }

      const armBend = w * 1.45 * Math.min(1.08, depthScale);
      h.leftArm.upper.rotation.set(-1.32 + w * 0.65, 0, -0.24 - w * 0.45);
      h.rightArm.upper.rotation.set(-1.32 + w * 0.65, 0, 0.24 + w * 0.45);
      h.leftArm.lower.rotation.set(-armBend, 0, 0.22 * w);
      h.rightArm.lower.rotation.set(-armBend, 0, -0.22 * w);
      h.leftArm.end.rotation.x = 1.1;
      h.rightArm.end.rotation.x = 1.1;
      return 0.35 + w * 0.65;
    }

    // -----------------------------------------------------------------------
    // 2. SIT-UPS (Home)
    // -----------------------------------------------------------------------
    case 'sit-ups': {
      p.mat.visible = true;
      const isVUp = variation === 'advanced';
      const curl = w * (variation === 'beginner' ? 0.55 : isVUp ? 1.18 : 1.12);
      h.pelvis.position.set(0, 0.13, -0.18);
      h.pelvis.rotation.x = -Math.PI / 2 + curl * 0.45;
      h.spine.rotation.x = curl * 0.52;
      h.chest.rotation.x = curl * 0.28;
      h.neck.rotation.x = 0.25 + curl * 0.18;

      if (isVUp) {
        h.leftLeg.upper.rotation.x = -w * 0.95;
        h.rightLeg.upper.rotation.x = -w * 0.95;
        h.leftLeg.lower.rotation.x = 0.22;
        h.rightLeg.lower.rotation.x = 0.22;
        h.leftArm.upper.rotation.set(-1.85 + w * 0.65, 0, -0.12);
        h.rightArm.upper.rotation.set(-1.85 + w * 0.65, 0, 0.12);
      } else {
        h.leftLeg.upper.rotation.x = -1.05 - curl * 0.42;
        h.rightLeg.upper.rotation.x = -1.05 - curl * 0.42;
        h.leftLeg.lower.rotation.x = 1.95;
        h.rightLeg.lower.rotation.x = 1.95;
        // Hands crossed near shoulders/temples
        h.leftArm.upper.rotation.set(-1.05, 0.35, -0.45);
        h.rightArm.upper.rotation.set(-1.05, -0.35, 0.45);
        h.leftArm.lower.rotation.set(-1.95, 0, 0);
        h.rightArm.lower.rotation.set(-1.95, 0, 0);
      }
      return 0.25 + w * 0.75;
    }

    // -----------------------------------------------------------------------
    // 3. PLANK (Home)
    // -----------------------------------------------------------------------
    case 'plank': {
      p.mat.visible = true;
      const breath = Math.sin(u * Math.PI * 2) * 0.015;
      const isKnee = variation === 'beginner';
      const isLegLift = variation === 'advanced';
      h.pelvis.position.set(0, 0.32 + breath, -0.15);
      h.pelvis.rotation.x = 1.48;
      h.neck.rotation.x = -0.32;

      // Forearms resting flat on mat
      h.leftArm.upper.rotation.set(-1.45, 0, -0.06);
      h.rightArm.upper.rotation.set(-1.45, 0, 0.06);
      h.leftArm.lower.rotation.set(-1.55, 0, 0);
      h.rightArm.lower.rotation.set(-1.55, 0, 0);

      if (isKnee) {
        h.leftLeg.lower.rotation.x = 1.2;
        h.rightLeg.lower.rotation.x = 1.2;
      } else if (isLegLift) {
        const s = Math.sin(u * Math.PI * 2);
        h.leftLeg.upper.rotation.x = s > 0 ? s * 0.42 : 0;
        h.rightLeg.upper.rotation.x = s < 0 ? -s * 0.42 : 0;
        h.leftLeg.end.rotation.x = -0.9;
        h.rightLeg.end.rotation.x = -0.9;
      } else {
        h.leftLeg.end.rotation.x = -0.95;
        h.rightLeg.end.rotation.x = -0.95;
      }
      return 0.65 + 0.35 * (0.5 + 0.5 * Math.sin(u * Math.PI * 4));
    }

    // -----------------------------------------------------------------------
    // 4. SQUATS (Home)
    // -----------------------------------------------------------------------
    case 'squats': {
      const jumpHop =
        variation === 'advanced' && u > 0.78
          ? Math.sin(((u - 0.78) / 0.22) * Math.PI) * 0.22
          : 0;
      const hipDrop = w * 0.36 * depthScale;
      const kneeBend = w * 1.45 * Math.min(1.12, depthScale);
      h.pelvis.position.set(0, 0.94 - hipDrop + jumpHop, -w * 0.14);
      h.pelvis.rotation.x = w * 0.28;
      h.spine.rotation.x = w * 0.2;
      h.neck.rotation.x = -w * 0.32;

      for (const [leg, side] of [
        [h.leftLeg, -1],
        [h.rightLeg, 1],
      ] as const) {
        leg.upper.rotation.set(-kneeBend * 0.85, 0, side * 0.16);
        leg.lower.rotation.set(kneeBend, 0, 0);
        leg.end.rotation.set(-kneeBend * 0.22 + (jumpHop > 0 ? 0.35 : 0), 0, 0);
      }

      // Arms counterbalance forward
      const armRaise = -w * 1.42;
      h.leftArm.upper.rotation.set(armRaise, 0, -0.1);
      h.rightArm.upper.rotation.set(armRaise, 0, 0.1);
      h.leftArm.lower.rotation.x = -0.18;
      h.rightArm.lower.rotation.x = -0.18;
      return 0.2 + w * 0.8;
    }

    // -----------------------------------------------------------------------
    // 5. LUNGES (Home)
    // -----------------------------------------------------------------------
    case 'lunges': {
      const phase = u < 0.5 ? u * 2 : (u - 0.5) * 2;
      const lw = repWave(phase, variation === 'advanced');
      const isLeftFront = u < 0.5;
      const frontLeg = isLeftFront ? h.leftLeg : h.rightLeg;
      const backLeg = isLeftFront ? h.rightLeg : h.leftLeg;

      const drop = lw * 0.33 * depthScale;
      h.pelvis.position.set(0, 0.94 - drop, 0);
      h.spine.rotation.x = lw * 0.08;

      frontLeg.upper.rotation.x = -lw * 1.22 * depthScale;
      frontLeg.lower.rotation.x = lw * 1.32 * depthScale;
      frontLeg.end.rotation.x = -lw * 0.12;

      backLeg.upper.rotation.x = lw * 0.65 * depthScale;
      backLeg.lower.rotation.x = lw * 1.28 * depthScale;
      backLeg.end.rotation.x = -lw * 0.55;

      // Athletic hands on hips / counter-balance
      h.leftArm.upper.rotation.set(lw * 0.15, 0, -0.35);
      h.rightArm.upper.rotation.set(lw * 0.15, 0, 0.35);
      h.leftArm.lower.rotation.set(-0.9, 0, 0.45);
      h.rightArm.lower.rotation.set(-0.9, 0, -0.45);
      return 0.2 + lw * 0.8;
    }

    // -----------------------------------------------------------------------
    // 6. JUMPING JACKS (Home)
    // -----------------------------------------------------------------------
    case 'jumping-jacks': {
      const isStep = variation === 'beginner';
      const isStar = variation === 'advanced';
      const hop = isStep
        ? 0
        : Math.abs(Math.sin(u * Math.PI * 2)) * (isStar ? 0.22 : 0.09);
      h.pelvis.position.set(0, 0.94 + hop, 0);

      const spread = w * (isStar ? 0.52 : 0.38);
      if (isStep) {
        const rightStep = Math.sin(u * Math.PI * 2) >= 0;
        h.leftLeg.upper.rotation.z = rightStep ? 0.02 : -spread;
        h.rightLeg.upper.rotation.z = rightStep ? spread : -0.02;
      } else {
        h.leftLeg.upper.rotation.z = -spread;
        h.rightLeg.upper.rotation.z = spread;
        const softKnee = (1 - Math.abs(Math.sin(u * Math.PI * 2))) * 0.14;
        h.leftLeg.upper.rotation.x = -softKnee;
        h.rightLeg.upper.rotation.x = -softKnee;
        h.leftLeg.lower.rotation.x = softKnee * 2;
        h.rightLeg.lower.rotation.x = softKnee * 2;
      }

      const armArc = w * 2.85;
      h.leftArm.upper.rotation.z = -0.14 - armArc;
      h.rightArm.upper.rotation.z = 0.14 + armArc;
      h.leftArm.lower.rotation.z = -0.12 * w;
      h.rightArm.lower.rotation.z = 0.12 * w;
      return 0.3 + w * 0.7;
    }

    // -----------------------------------------------------------------------
    // 7. MOUNTAIN CLIMBERS (Home)
    // -----------------------------------------------------------------------
    case 'mountain-climbers': {
      p.mat.visible = true;
      const alt = Math.sin(u * Math.PI * 2);
      const isCross = variation === 'advanced';
      const driveL = Math.max(0, alt);
      const driveR = Math.max(0, -alt);

      h.pelvis.position.set(0, 0.46, -0.18);
      h.pelvis.rotation.x = 1.24;
      h.neck.rotation.x = -0.62;

      h.leftArm.upper.rotation.set(-1.26, 0, -0.08);
      h.rightArm.upper.rotation.set(-1.26, 0, 0.08);
      h.leftArm.end.rotation.x = 1.1;
      h.rightArm.end.rotation.x = 1.1;

      h.leftLeg.upper.rotation.set(-driveL * 1.48, isCross ? driveL * 0.32 : 0, 0);
      h.leftLeg.lower.rotation.x = driveL * 1.55;
      h.rightLeg.upper.rotation.set(-driveR * 1.48, isCross ? -driveR * 0.32 : 0, 0);
      h.rightLeg.lower.rotation.x = driveR * 1.55;
      return 0.4 + Math.abs(alt) * 0.6;
    }

    // -----------------------------------------------------------------------
    // 8. BENCH PRESS (Gym)
    // -----------------------------------------------------------------------
    case 'bench-press': {
      p.benchStation.visible = true;
      // Supine on bench pad (head toward -Z, feet planted at +Z)
      h.pelvis.position.set(0, 0.6, 0.25);
      h.pelvis.rotation.x = -Math.PI / 2;
      h.spine.rotation.x = -0.05; // slight athletic arch
      h.chest.rotation.x = 0.05;

      // Feet planted flat on floor straddling bench
      h.leftLeg.upper.rotation.set(0.25, 0, -0.26);
      h.rightLeg.upper.rotation.set(0.25, 0, 0.26);
      h.leftLeg.lower.rotation.x = 1.32;
      h.rightLeg.lower.rotation.x = 1.32;

      // Bar travels smoothly between chest (0.76m) and lockout (1.16m)
      const pressAmt = 1 - w; // 1 = top lockout, 0 = chest touch
      const range = variation === 'beginner' ? 0.28 : 0.38;
      const barY = 0.78 + pressAmt * range;
      p.benchBarbell.position.set(0, barY, -0.02);

      // Arms match bar height with ~50° elbow tuck
      const elbowDrop = w * 1.35 * Math.min(1.05, depthScale);
      h.leftArm.upper.rotation.set(-1.55 + elbowDrop * 0.5, 0, -0.22 - w * 0.68);
      h.rightArm.upper.rotation.set(-1.55 + elbowDrop * 0.5, 0, 0.22 + w * 0.68);
      h.leftArm.lower.rotation.set(-elbowDrop * 0.92, 0, w * 0.38);
      h.rightArm.lower.rotation.set(-elbowDrop * 0.92, 0, -w * 0.38);
      return 0.25 + w * 0.75;
    }

    // -----------------------------------------------------------------------
    // 9. DUMBBELL CURLS (Gym)
    // -----------------------------------------------------------------------
    case 'dumbbell-curls': {
      p.leftDumbbell.visible = true;
      p.rightDumbbell.visible = true;
      const isAlt = variation === 'beginner';

      const wL = isAlt
        ? u < 0.5
          ? repWave(u * 2)
          : 0
        : w;
      const wR = isAlt
        ? u >= 0.5
          ? repWave((u - 0.5) * 2)
          : 0
        : w;

      h.leftLeg.upper.rotation.z = -0.07;
      h.rightLeg.upper.rotation.z = 0.07;

      // Elbows pinned cleanly beside ribs
      h.leftArm.upper.rotation.set(-0.08 - wL * 0.1, 0, -0.1);
      h.rightArm.upper.rotation.set(-0.08 - wR * 0.1, 0, 0.1);
      h.leftArm.lower.rotation.set(-0.18 - wL * 2.15, wL * 0.25, 0);
      h.rightArm.lower.rotation.set(-0.18 - wR * 2.15, -wR * 0.25, 0);
      return 0.2 + Math.max(wL, wR) * 0.8;
    }

    // -----------------------------------------------------------------------
    // 10. SHOULDER PRESS (Gym)
    // -----------------------------------------------------------------------
    case 'shoulder-press': {
      p.leftDumbbell.visible = true;
      p.rightDumbbell.visible = true;
      const isArnold = variation === 'advanced';
      const press = w * (variation === 'beginner' ? 0.78 : 1.0);

      h.leftLeg.upper.rotation.z = -0.09;
      h.rightLeg.upper.rotation.z = 0.09;

      const arnoldRot = isArnold ? (1 - press) * 1.15 : 0;
      h.leftArm.upper.rotation.set(-0.22 - press * 0.08, arnoldRot, -1.45 - press * 1.38);
      h.rightArm.upper.rotation.set(-0.22 - press * 0.08, -arnoldRot, 1.45 + press * 1.38);
      h.leftArm.lower.rotation.set(0, 0, -1.55 * (1 - press * 0.92));
      h.rightArm.lower.rotation.set(0, 0, 1.55 * (1 - press * 0.92));
      return 0.25 + press * 0.75;
    }

    // -----------------------------------------------------------------------
    // 11. LAT PULLDOWN (Gym)
    // -----------------------------------------------------------------------
    case 'lat-pulldown': {
      p.latTower.visible = true;
      // Seated facing cable tower (+Z)
      h.pelvis.position.set(0, 0.56, -0.08);
      h.spine.rotation.x = -0.14 - w * 0.08; // subtle athletic lean back
      h.neck.rotation.x = 0.14;

      h.leftLeg.upper.rotation.set(-1.5, 0, -0.08);
      h.rightLeg.upper.rotation.set(-1.5, 0, 0.08);
      h.leftLeg.lower.rotation.x = 1.52;
      h.rightLeg.lower.rotation.x = 1.52;

      const barY = 1.82 - w * 0.58 * Math.min(1.06, depthScale);
      const barZ = 0.02 + w * 0.08;
      p.latBar.position.set(0, barY, barZ);
      stretchCable(p.latCable, 0, 2.22, -0.05, 0, barY, barZ);

      // Wide grip arms pulling elbows down toward ribs
      h.leftArm.upper.rotation.set(-0.18, 0, -2.55 + w * 1.45);
      h.rightArm.upper.rotation.set(-0.18, 0, 2.55 - w * 1.45);
      h.leftArm.lower.rotation.set(-0.15 - w * 1.5, 0, -0.25 + w * 0.25);
      h.rightArm.lower.rotation.set(-0.15 - w * 1.5, 0, 0.25 - w * 0.25);
      return 0.2 + w * 0.8;
    }

    // -----------------------------------------------------------------------
    // 12. LEG PRESS (Gym)
    // -----------------------------------------------------------------------
    case 'leg-press': {
      p.legPressStation.visible = true;
      h.pelvis.position.set(0, 0.38, -0.14);
      h.pelvis.rotation.x = -0.68;
      h.neck.rotation.x = 0.35;

      // Hands holding side anchor handles
      h.leftArm.upper.rotation.set(0.45, 0, -0.22);
      h.rightArm.upper.rotation.set(0.45, 0, 0.22);
      h.leftArm.lower.rotation.x = -0.5;
      h.rightArm.lower.rotation.x = -0.5;

      const bend = w * 1.25 * Math.min(1.12, depthScale);
      h.leftLeg.upper.rotation.set(-0.85 - bend * 0.72, 0, -0.11);
      h.rightLeg.upper.rotation.set(-0.85 - bend * 0.72, 0, 0.11);
      h.leftLeg.lower.rotation.x = 0.2 + bend * 1.15;
      h.rightLeg.lower.rotation.x = 0.2 + bend * 1.15;
      h.leftLeg.end.rotation.x = -0.15 - bend * 0.2;
      h.rightLeg.end.rotation.x = -0.15 - bend * 0.2;

      // Sled slides smoothly along 45° guide rails
      const slide = 1 - w * Math.min(1.08, depthScale);
      const sledDist = 0.26 + slide * 0.38;
      p.legPressSled.position.set(0, 0.56 + sledDist, 0.24 + sledDist);
      return 0.25 + w * 0.75;
    }

    // -----------------------------------------------------------------------
    // 13. DEADLIFT (Gym)
    // -----------------------------------------------------------------------
    case 'deadlift': {
      p.deadliftBarbell.visible = true;
      const isRDL = variation === 'beginner';
      const lift = w; // 0 = floor setup, 1 = tall lockout
      const hinge = (1 - lift) * (isRDL ? 0.92 : 1.05);
      const knee = (1 - lift) * (isRDL ? 0.32 : 0.95);

      const hipY = 0.94 - (1 - lift) * (isRDL ? 0.14 : 0.31);
      h.pelvis.position.set(0, hipY, -(1 - lift) * 0.14);
      h.pelvis.rotation.x = hinge;
      h.spine.rotation.x = 0.04; // locked neutral flat back!
      h.neck.rotation.x = -hinge * 0.45;

      h.leftLeg.upper.rotation.set(-hinge * 0.55 - knee * 0.45, 0, -0.07);
      h.rightLeg.upper.rotation.set(-hinge * 0.55 - knee * 0.45, 0, 0.07);
      h.leftLeg.lower.rotation.x = knee;
      h.rightLeg.lower.rotation.x = knee;
      h.leftLeg.end.rotation.x = -knee * 0.28;
      h.rightLeg.end.rotation.x = -knee * 0.28;

      // Arms hang strictly vertical pulling bar close to shins
      h.leftArm.upper.rotation.set(-hinge + 0.04, 0, -0.06);
      h.rightArm.upper.rotation.set(-hinge + 0.04, 0, 0.06);

      const minBarY = isRDL ? 0.38 : 0.225;
      const barY = minBarY + lift * (0.76 - minBarY);
      p.deadliftBarbell.position.set(0, barY, 0.2);
      return 0.25 + (1 - Math.abs(lift - 0.55) * 1.4);
    }

    // -----------------------------------------------------------------------
    // 14. CABLE TRICEPS PUSHDOWN (Gym)
    // -----------------------------------------------------------------------
    case 'cable-triceps-pushdown': {
      p.tricepTower.visible = true;
      // Standing facing cable tower (+Z) with subtle 10° athletic lean
      h.pelvis.position.set(0, 0.94, -0.1);
      h.spine.rotation.x = 0.16;
      h.neck.rotation.x = -0.12;
      h.leftLeg.upper.rotation.set(-0.08, 0, -0.09);
      h.rightLeg.upper.rotation.set(0.08, 0, 0.09);

      const push = w * (variation === 'beginner' ? 0.8 : 1.0);
      // Elbows glued strictly beside ribcage
      h.leftArm.upper.rotation.set(-0.18, 0, -0.08);
      h.rightArm.upper.rotation.set(-0.18, 0, 0.08);

      const elbowBend = 1.65 * (1 - push * 0.94);
      h.leftArm.lower.rotation.set(-elbowBend, -0.18, 0);
      h.rightArm.lower.rotation.set(-elbowBend, 0.18, 0);

      const barY = 1.24 - push * 0.34;
      const barZ = 0.31 - push * 0.06;
      p.tricepBar.position.set(0, barY, barZ);
      stretchCable(p.tricepCable, 0, 2.16, 0.34, 0, barY + 0.02, barZ);
      return 0.2 + push * 0.8;
    }
  }
}

export function ThreeExerciseStage({
  exerciseId,
  variation,
  isPlaying,
  speed,
  loop,
  highlightMuscles,
  cameraPreset,
  autoRotate,
  scrubProgress,
  replaySignal = 0,
  onProgress,
  onCompleteSingleRep,
  className = '',
}: ThreeExerciseStageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Store live interactive state in refs so WebGL scene never tears down on prop change
  const stateRef = useRef({
    exerciseId,
    variation,
    isPlaying,
    speed,
    loop,
    highlightMuscles,
    autoRotate,
    scrubProgress: scrubProgress ?? null,
    onProgress,
    onCompleteSingleRep,
  });
  stateRef.current = {
    exerciseId,
    variation,
    isPlaying,
    speed,
    loop,
    highlightMuscles,
    autoRotate,
    scrubProgress: scrubProgress ?? null,
    onProgress,
    onCompleteSingleRep,
  };

  const progressRef = useRef(0);
  const repCountRef = useRef(0);
  const cameraGoalRef = useRef<{
    pos: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    pos: new THREE.Vector3(2.45, 1.85, 2.75),
    target: new THREE.Vector3(0, 0.85, 0),
    active: false,
  });

  // Smooth camera transition when preset or exercise changes
  useEffect(() => {
    const base = CAMERA_COORDS[cameraPreset];
    const ov = FLOOR_CAMERA_OVERRIDES[exerciseId];
    const scale = ov?.distScale ?? 1;
    const targetY = ov?.targetY ?? base.target[1];
    cameraGoalRef.current = {
      pos: new THREE.Vector3(
        base.pos[0] * scale,
        base.pos[1] * (ov ? 0.88 : 1),
        base.pos[2] * scale
      ),
      target: new THREE.Vector3(base.target[0], targetY, base.target[2]),
      active: true,
    };
  }, [cameraPreset, exerciseId]);

  // Restart rep on exercise switch or replay button click
  useEffect(() => {
    progressRef.current = 0;
    repCountRef.current = 0;
  }, [exerciseId, replaySignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070d1b);
    scene.fog = new THREE.FogExp2(0x070d1b, 0.085);

    const width = Math.max(200, container.clientWidth);
    const height = Math.max(200, container.clientHeight);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 45);
    camera.position.copy(cameraGoalRef.current.pos);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Mandatory studio environment reflection (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    // 3-Point Athletic Studio Lighting Rig
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0b1222, 0.72);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(3.8, 6.2, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 16;
      keyLight.shadow.camera.left = -2.8;
      keyLight.shadow.camera.right = 2.8;
      keyLight.shadow.camera.top = 3.2;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimBlue = new THREE.DirectionalLight(0x1d6bff, 1.15);
    rimBlue.position.set(-3.6, 3.2, -3.5);
    scene.add(rimBlue);

    const fillOrange = new THREE.DirectionalLight(0xff6b1a, 0.45);
    fillOrange.position.set(2.5, 1.4, -3.2);
    scene.add(fillOrange);

    // Circular Dark Gym Studio Platform + Subtle Floor Grid
    const floorGeo = new THREE.CircleGeometry(6.5, 48);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b1325,
      roughness: 0.84,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.82, 0.02, 48),
      new THREE.MeshStandardMaterial({
        color: 0x101c34,
        roughness: 0.62,
        metalness: 0.18,
      })
    );
    platform.position.y = -0.01;
    platform.receiveShadow = true;
    scene.add(platform);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.72, 1.77, 64),
      new THREE.MeshBasicMaterial({
        color: 0x1d6bff,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.003;
    scene.add(ring);

    const grid = new THREE.GridHelper(10, 20, 0x1e3a6d, 0x111e38);
    grid.position.y = 0.001;
    scene.add(grid);

    // Build Articulated 3D Human + Equipment
    const human = buildHumanRig();
    scene.add(human.root);

    const equipment = buildEquipmentProps(human);
    scene.add(equipment.group);

    // OrbitControls for full 360-degree viewing
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(cameraGoalRef.current.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 6.2;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minPolarAngle = 0.18;
    controls.autoRotateSpeed = 1.6;

    const cancelGoal = () => {
      cameraGoalRef.current.active = false;
    };
    controls.addEventListener('start', cancelGoal);

    // Reusable glow colors
    const primaryGlow = new THREE.Color(0xff5a1f);
    const secondaryGlow = new THREE.Color(0x1d6bff);
    const blackColor = new THREE.Color(0x000000);

    // ResizeObserver for crisp responsive framing
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = Math.max(120, container.clientWidth);
      const h = Math.max(120, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let lastProgressReport = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const spec = EXERCISES_3D_MAP[s.exerciseId];

      // Advance phase
      if (s.scrubProgress !== null) {
        progressRef.current = Math.max(0, Math.min(1, s.scrubProgress));
      } else if (s.isPlaying) {
        const next = progressRef.current + (dt * s.speed) / spec.cycleSeconds;
        if (next >= 1) {
          if (s.loop) {
            progressRef.current = next % 1;
            repCountRef.current += 1;
          } else {
            progressRef.current = 1;
            repCountRef.current += 1;
            s.onCompleteSingleRep?.();
          }
        } else {
          progressRef.current = next;
        }
      }

      // Apply biomechanics pose & get muscle activation intensity (0..1)
      const activation = Math.max(
        0,
        Math.min(
          1,
          applyExercisePose(
            s.exerciseId,
            s.variation,
            progressRef.current,
            human,
            equipment
          )
        )
      );

      // Update highlighted muscles emissive glow
      const primarySet = new Set(spec.primaryMuscles);
      const secondarySet = new Set(spec.secondaryMuscles);
      (Object.keys(human.muscleMaterials) as MuscleGroupKey[]).forEach(
        (key) => {
          const mat = human.muscleMaterials[key];
          if (!s.highlightMuscles) {
            mat.emissive.copy(blackColor);
            mat.emissiveIntensity = 0;
          } else if (primarySet.has(key)) {
            mat.emissive.copy(primaryGlow);
            mat.emissiveIntensity = 0.45 + activation * 1.15;
          } else if (secondarySet.has(key)) {
            mat.emissive.copy(secondaryGlow);
            mat.emissiveIntensity = 0.22 + activation * 0.58;
          } else {
            mat.emissive.copy(blackColor);
            mat.emissiveIntensity = 0;
          }
        }
      );

      // Smoothly lerp camera toward preset when requested
      if (cameraGoalRef.current.active) {
        const lerpAlpha = isSoftwareGl ? 0.55 : Math.min(1, dt * 6.5);
        camera.position.lerp(cameraGoalRef.current.pos, lerpAlpha);
        controls.target.lerp(cameraGoalRef.current.target, lerpAlpha);
        if (
          camera.position.distanceTo(cameraGoalRef.current.pos) < 0.02 &&
          controls.target.distanceTo(cameraGoalRef.current.target) < 0.02
        ) {
          cameraGoalRef.current.active = false;
        }
      }

      controls.autoRotate = s.autoRotate && !isSoftwareGl;
      controls.update();

      renderer.render(scene, camera);

      // Throttle React progress callback (~18Hz) to keep UI silky smooth
      if (s.onProgress && now - lastProgressReport > 55) {
        lastProgressReport = now;
        s.onProgress(progressRef.current, repCountRef.current);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', cancelGoal);
      controls.dispose();
      envRT.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full touch-none select-none cursor-grab active:cursor-grabbing ${className}`}
      aria-label={`Interactive 3D animation for ${EXERCISES_3D_MAP[exerciseId].name}`}
    />
  );
}
