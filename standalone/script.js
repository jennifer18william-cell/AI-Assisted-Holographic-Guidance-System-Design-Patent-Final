import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Component Data
const COMPONENTS = {
  'robotic-arm': {
    name: 'Precision Articulated Robotic Arm',
    function: 'Precision articulated robotic mechanism designed to position and control surgical instruments.',
    role: 'Provides steady, multi-degree-of-freedom spatial positioning under master-slave surgeon control.',
    specs: '7-DOF Articulated Joint Kinematics · Brushless DC Servomotors · Harmonic Drive'
  },
  'surgical-instrument': {
    name: 'Surgical Instrument (EndoWrist)',
    function: 'Interchangeable conceptual instrument module attached to the robotic arm.',
    role: 'Executes high-precision tissue manipulation, grasping, and micro-dissection.',
    specs: '8.0mm Modular Shaft · ±90° Wrist Articulation · Tungsten Drive Cables'
  },
  'holographic-display': {
    name: 'Holographic Display',
    function: 'Transparent visualization interface showing conceptual AI-assisted anatomical guidance.',
    role: 'Projects registered 3D anatomical models, resection volumes, and critical risk boundaries.',
    specs: 'Transparent Optical Waveguide · 70° FOV · 120Hz Co-Located HUD'
  },
  'patient-table': {
    name: 'Patient Operating Table',
    function: 'Central operating platform supporting the patient during the conceptual procedure.',
    role: 'Maintains sterile patient positioning with synchronized multi-axis motorized tilt.',
    specs: 'Trendelenburg ±30° · Radiolucent Carbon Fiber · 250kg Capacity'
  },
  'surgeon-console': {
    name: 'Surgeon Master Console',
    function: 'Control interface through which the surgeon can monitor and verify the system.',
    role: 'Translates natural surgeon hand and wrist movements into digital commands with 3D stereo feedback.',
    specs: 'Dual 4K Stereoscopic Eyepieces · Force Feedback Master Grips · 7-Function Foot Pedals'
  },
  'medical-camera': {
    name: 'Medical Camera (3D Endoscope)',
    function: 'Conceptual imaging component used to provide visual information to the system.',
    role: 'Supplies real-time stereoscopic high-definition video for spatial surface tracking.',
    specs: 'Dual 4K CMOS Sensors · LED Illumination Ring · Structured Light Projector'
  },
  'ai-processing-unit': {
    name: 'AI Processing Unit',
    function: 'Conceptual computing module responsible for processing medical imaging information and generating visualization suggestions.',
    role: 'Fuses pre-op CT/MRI scans with intra-op camera tracking to calculate suggested tool pathways.',
    specs: 'Multi-GPU Edge Neural Engine · <16ms Latency · Dual-Channel Watchdog Interlocks'
  }
};

// 1. Scene, Camera, Renderer Setup
const container = document.getElementById('viewport-container');
const canvas = document.getElementById('canvas3d');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020617);
scene.fog = new THREE.FogExp2(0x020617, 0.04);

const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 50);
camera.position.set(3.6, 2.9, 4.0);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.target.set(0, 1.4, 0);
controls.maxPolarAngle = Math.PI / 2 + 0.02;

// Lights
const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.7);
scene.add(ambientLight);

const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.8);
keyLight.position.set(4, 7, 5);
keyLight.castShadow = true;
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.7);
fillLight.position.set(-5, 4, -2);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0x06b6d4, 1.0);
rimLight.position.set(0, 5, -6);
scene.add(rimLight);

const surgicalSpot = new THREE.SpotLight(0xffffff, 2.5, 8, Math.PI / 6, 0.4, 1.0);
surgicalSpot.position.set(0, 4.2, 0);
surgicalSpot.target.position.set(0, 1.3, 0);
scene.add(surgicalSpot);
scene.add(surgicalSpot.target);

// 2. Procedural Engineering Model Construction
const rootGroup = new THREE.Group();
scene.add(rootGroup);

const clickableMeshes = [];
const matWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25 });
const matGraphite = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.7 });
const matChrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.1, metalness: 0.9 });
const matCyan = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0ea5e9, emissiveIntensity: 0.5 });
const matBed = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.4 });
const matDrape = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.8 });

function tag(mesh, id) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = { componentId: id };
  clickableMeshes.push(mesh);
}

// Operating Table
const tableGroup = new THREE.Group();
tableGroup.userData = { home: new THREE.Vector3(0, 0, 0), exploded: new THREE.Vector3(0, -0.6, 0) };
const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.2, 2.6), matGraphite);
tBase.position.set(0, 0.1, 0); tag(tBase, 'patient-table');
const tCol = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.9), matWhite);
tCol.position.set(0, 0.5, 0); tag(tCol, 'patient-table');
const tBed = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 2.5), matWhite);
tBed.position.set(0, 1.15, 0); tag(tBed, 'patient-table');
const tMattress = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 2.3), matBed);
tMattress.position.set(0, 1.25, 0); tag(tMattress, 'patient-table');

// Realistic Patient on Table
const matSkinPat = new THREE.MeshStandardMaterial({ color: 0xdeb896, roughness: 0.65 });
const matPillowPat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.35 });
const matCapPat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 });
const matDrapePat = new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.85 });

// Gel head cradle pillow
const patPillow = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.42), matPillowPat);
patPillow.position.set(0, 1.32, -0.90); tag(patPillow, 'patient-table');
// Patient head
const patHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 16), matSkinPat);
patHead.position.set(0, 1.40, -0.88); patHead.scale.set(0.92, 1.15, 1.1); tag(patHead, 'patient-table');
const patCap = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.7), matCapPat);
patCap.position.set(0, 1.405, -0.89); tag(patCap, 'patient-table');
// Surgical drape covering body
const patDrape = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.18, 1.45), matDrapePat);
patDrape.position.set(0, 1.36, 0.05); tag(patDrape, 'patient-table');
// Bare feet exposed at foot of table
const footL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.16), matSkinPat);
footL.position.set(-0.11, 1.36, 1.05); footL.rotation.x = -Math.PI / 8;
const footR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.16), matSkinPat);
footR.position.set(0.11, 1.36, 1.05); footR.rotation.x = -Math.PI / 8;

tableGroup.add(tBase, tCol, tBed, tMattress, patPillow, patHead, patCap, patDrape, footL, footR);
rootGroup.add(tableGroup);

// Robot Cart & 4 Arms
const robotCart = new THREE.Group();
robotCart.position.set(-1.8, 0, -0.2);
const cartMesh = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.45, 1.2), matWhite);
cartMesh.position.set(0, 0.25, 0); tag(cartMesh, 'robotic-arm');
const mastMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 2.1, 24), matWhite);
mastMesh.position.set(0, 1.5, 0); tag(mastMesh, 'robotic-arm');
const hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.32, 0.4, 24), matGraphite);
hubMesh.position.set(0, 2.5, 0); tag(hubMesh, 'robotic-arm');
robotCart.add(cartMesh, mastMesh, hubMesh);
rootGroup.add(robotCart);

const armGroups = [];
const armConfigs = [
  { isCam: false, offset: new THREE.Vector3(-0.6, 0.4, -0.8), reach: new THREE.Vector3(0, 1.48, -0.2) },
  { isCam: true,  offset: new THREE.Vector3(-0.4, 0.7, -0.2), reach: new THREE.Vector3(0, 1.55, -0.05) },
  { isCam: false, offset: new THREE.Vector3(-0.4, 0.6, 0.5),  reach: new THREE.Vector3(0.05, 1.46, 0.12) },
  { isCam: false, offset: new THREE.Vector3(-0.6, 0.4, 0.9),  reach: new THREE.Vector3(0, 1.48, 0.32) }
];

armConfigs.forEach((cfg, idx) => {
  const arm = new THREE.Group();
  arm.userData = { home: new THREE.Vector3(0, 0, 0), exploded: cfg.offset };
  const sPos = new THREE.Vector3(-1.8 + Math.cos(idx - 1.5) * 0.35, 2.45, -0.2 + Math.sin(idx - 1.5) * 0.35);
  const elbow = new THREE.Vector3((sPos.x + cfg.reach.x) * 0.5 - 0.2, sPos.y + 0.3, (sPos.z + cfg.reach.z) * 0.5);

  const bicep = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(sPos, elbow), 12, 0.07, 12, false), matWhite);
  tag(bicep, cfg.isCam ? 'medical-camera' : 'robotic-arm');
  const forearm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(elbow, cfg.reach), 12, 0.05, 12, false), matWhite);
  tag(forearm, cfg.isCam ? 'medical-camera' : 'robotic-arm');
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 12), matChrome);
  shaft.position.copy(cfg.reach);
  tag(shaft, cfg.isCam ? 'medical-camera' : 'surgical-instrument');

  arm.add(bicep, forearm, shaft);
  armGroups.push(arm);
  rootGroup.add(arm);
});

// Overhead Holographic Display
const holoGroup = new THREE.Group();
holoGroup.userData = { home: new THREE.Vector3(0, 0, 0), exploded: new THREE.Vector3(0, 1.2, 0) };
const holoFrame = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.04), matGraphite);
holoFrame.position.set(0, 2.65, -0.15); tag(holoFrame, 'holographic-display');
const holoScreenMat = new THREE.MeshBasicMaterial({ color: 0x0284c7, transparent: true, opacity: 0.55, wireframe: true });
const holoScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.5), holoScreenMat);
holoScreen.position.set(0, 2.65, -0.12); tag(holoScreen, 'holographic-display');
holoGroup.add(holoFrame, holoScreen);
rootGroup.add(holoGroup);

// Volumetric 3D Brain Tumor Hologram directly above patient's head
const holoField = new THREE.Group();
holoField.position.set(0, 1.76, -0.88);

const holoLayers = {
  anatomy: new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 20), new THREE.MeshBasicMaterial({ color: 0x00e5ff, wireframe: true, transparent: true, opacity: 0.4 })),
  targetRegion: new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), new THREE.MeshStandardMaterial({ color: 0xff2a6d, emissive: 0xff0055, emissiveIntensity: 1.4 })),
  criticalStructures: new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48 })),
  riskZone: new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.25 })),
  suggestedPathway: new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(0.08, 0.25, -0.05), new THREE.Vector3(0.02, 0.02, -0.02)), 16, 0.009, 10, false), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }))
};
holoLayers.targetRegion.position.set(0.02, 0.02, -0.02);
holoLayers.criticalStructures.position.set(-0.03, 0.02, -0.02);
holoLayers.riskZone.position.set(0.02, 0.02, -0.02);

Object.values(holoLayers).forEach(l => holoField.add(l));
rootGroup.add(holoField);

// Projected cyan light illuminating the patient's head
const holoLight = new THREE.PointLight(0x00e5ff, 3.2, 2.5);
holoLight.position.set(0, 1.76, -0.88);
rootGroup.add(holoLight);

// Surgeon Console & Realistic Seated Surgeon Operator (5 meters remote cockpit)
const consoleGroup = new THREE.Group();
consoleGroup.position.set(4.0, 0, 3.0);
consoleGroup.rotation.y = -Math.PI * 0.7;
consoleGroup.userData = { home: new THREE.Vector3(4.0, 0, 3.0), exploded: new THREE.Vector3(5.0, 0, 3.8) };

// Materials for surgeon and console
const matScrubBlue = new THREE.MeshStandardMaterial({ color: 0x224a96, roughness: 0.8 });
const matSkin = new THREE.MeshStandardMaterial({ color: 0xdeb896, roughness: 0.6 });
const matOrangeAccent = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35 });
const matPedalBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb });
const matPedalYellow = new THREE.MeshStandardMaterial({ color: 0xeab308 });

// Base chassis & platform
const conBase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 1.9), matWhite);
conBase.position.set(0, 0.04, 0.45); tag(conBase, 'surgeon-console');
const runnerMat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.02, 1.7), matGraphite);
runnerMat.position.set(0, 0.081, 0.45);
const conTower = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.15, 0.55), matWhite);
conTower.position.set(0, 0.65, -0.22); tag(conTower, 'surgeon-console');
const hood = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.44), matGraphite);
hood.position.set(0, 1.44, 0.04); hood.rotation.x = -Math.PI / 10; tag(hood, 'surgeon-console');

// Eyepiece lenses
const ocularL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16), matCyan);
ocularL.position.set(-0.11, 1.43, 0.22); ocularL.rotation.x = Math.PI / 2 - Math.PI / 10;
const ocularR = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 16), matCyan);
ocularR.position.set(0.11, 1.43, 0.22); ocularR.rotation.x = Math.PI / 2 - Math.PI / 10;

// Forearm rest shelf & controllers
const armrestShelf = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.32), matWhite);
armrestShelf.position.set(0, 0.92, 0.26); tag(armrestShelf, 'surgeon-console');
const padL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.26), matGraphite);
padL.position.set(-0.25, 0.946, 0.27);
const padR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.26), matGraphite);
padR.position.set(0.25, 0.946, 0.27);

// Dual Master Tool Manipulators (MTM)
const gripL = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.12, 12), matChrome);
gripL.position.set(-0.18, 1.05, 0.20); gripL.rotation.x = -Math.PI / 6;
const gripR = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.12, 12), matChrome);
gripR.position.set(0.18, 1.05, 0.20); gripR.rotation.x = -Math.PI / 6;

// Foot pedals
const pedalTray = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.34), matGraphite);
pedalTray.position.set(0, 0.09, 0.32); pedalTray.rotation.x = -Math.PI / 16;
const pYellow = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.16), matPedalYellow);
pYellow.position.set(-0.16, 0.11, 0.32); pYellow.rotation.x = -Math.PI / 14;
const pBlue = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.16), matPedalBlue);
pBlue.position.set(-0.06, 0.11, 0.32); pBlue.rotation.x = -Math.PI / 14;
const pClutch = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.035, 0.16), matChrome);
pClutch.position.set(0.06, 0.11, 0.32); pClutch.rotation.x = -Math.PI / 14;

// High-resolution monitor on arm
const monArm = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 12), matChrome);
monArm.position.set(0.40, 1.48, -0.06); monArm.rotation.z = -Math.PI / 10;
const monitorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.36, 0.03), matGraphite);
monitorMesh.position.set(0.42, 1.72, 0.02); monitorMesh.rotation.set(-Math.PI / 16, -Math.PI / 6, 0); tag(monitorMesh, 'surgeon-console');

const texLoader = new THREE.TextureLoader();
const brainTexture = texLoader.load('images/brain_tumor_hologram.jpg');
const screenMat = new THREE.MeshBasicMaterial({ map: brainTexture });
const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), screenMat);
screenMesh.position.set(0.41, 1.72, 0.036); screenMesh.rotation.set(-Math.PI / 16, -Math.PI / 6, 0); tag(screenMesh, 'surgeon-console');

// Ergonomic Chair with orange rim
const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.05, 24), matGraphite);
chairBase.position.set(0, 0.07, 0.76);
const chairPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.44, 16), matChrome);
chairPedestal.position.set(0, 0.28, 0.76);
const seatOrangeRim = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.50), matOrangeAccent);
seatOrangeRim.position.set(0, 0.50, 0.76);
const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.46), matGraphite);
seatCushion.position.set(0, 0.51, 0.76);
const backOrangeRim = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.05), matOrangeAccent);
backOrangeRim.position.set(0, 0.86, 0.98); backOrangeRim.rotation.x = Math.PI / 24;
const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.06), matGraphite);
backCushion.position.set(0, 0.86, 0.97); backCushion.rotation.x = Math.PI / 24;
// Rear safety frame arch
const archL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.88, 12), matChrome);
archL.position.set(-0.44, 0.52, 1.20); archL.rotation.x = -Math.PI / 14;
const archR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.88, 12), matChrome);
archR.position.set(0.44, 0.52, 1.20); archR.rotation.x = -Math.PI / 14;
const archBar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.90, 12), matChrome);
archBar.position.set(0, 0.94, 1.10); archBar.rotation.z = Math.PI / 2;

// Seated Surgeon in Royal Blue scrubs
const surgeonHips = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.32), matScrubBlue);
surgeonHips.position.set(0, 0.58, 0.76);
const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.36, 12), matScrubBlue);
thighL.position.set(-0.13, 0.56, 0.58); thighL.rotation.x = Math.PI / 2 + 0.05;
const thighR = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.36, 12), matScrubBlue);
thighR.position.set(0.13, 0.56, 0.58); thighR.rotation.x = Math.PI / 2 + 0.05;
const shinL = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.38, 12), matScrubBlue);
shinL.position.set(-0.13, 0.34, 0.38); shinL.rotation.x = -Math.PI / 18;
const shinR = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.052, 0.38, 12), matScrubBlue);
shinR.position.set(0.13, 0.34, 0.38); shinR.rotation.x = -Math.PI / 18;
const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.20), matGraphite);
shoeL.position.set(-0.13, 0.10, 0.32);
const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.04, 0.20), matGraphite);
shoeR.position.set(0.13, 0.10, 0.32);

// Surgeon Torso & Head
const surgeonTorso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.24), matScrubBlue);
surgeonTorso.position.set(0, 0.90, 0.68); surgeonTorso.rotation.x = -Math.PI / 16;
const armUpL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.26, 12), matSkin);
armUpL.position.set(-0.22, 0.90, 0.60); armUpL.rotation.x = -Math.PI / 6;
const armUpR = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.044, 0.26, 12), matSkin);
armUpR.position.set(0.22, 0.90, 0.60); armUpR.rotation.x = -Math.PI / 6;
const armDownL = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.28, 12), matSkin);
armDownL.position.set(-0.20, 0.92, 0.40); armDownL.rotation.x = Math.PI / 2.3;
const armDownR = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.28, 12), matSkin);
armDownR.position.set(0.20, 0.92, 0.40); armDownR.rotation.x = Math.PI / 2.3;
const handL = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.032, 0.07), matSkin);
handL.position.set(-0.18, 1.03, 0.24);
const handR = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.032, 0.07), matSkin);
handR.position.set(0.18, 1.03, 0.24);

// Head with Surgical Cap
const surgeonHead = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 16), matSkin);
surgeonHead.position.set(0, 1.20, 0.52); surgeonHead.rotation.x = -Math.PI / 10;
const surgCap = new THREE.Mesh(new THREE.SphereGeometry(0.112, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), matScrubBlue);
surgCap.position.set(0, 1.21, 0.52); surgCap.rotation.x = -Math.PI / 10;

consoleGroup.add(
  conBase, runnerMat, conTower, hood, ocularL, ocularR,
  armrestShelf, padL, padR, gripL, gripR,
  pedalTray, pYellow, pBlue, pClutch,
  monArm, monitorMesh, screenMesh,
  chairBase, chairPedestal, seatOrangeRim, seatCushion, backOrangeRim, backCushion, archL, archR, archBar,
  surgeonHips, thighL, thighR, shinL, shinR, shoeL, shoeR,
  surgeonTorso, armUpL, armUpR, armDownL, armDownR, handL, handR, surgeonHead, surgCap
);
rootGroup.add(consoleGroup);

// AI Unit
const aiGroup = new THREE.Group();
aiGroup.position.set(-1.2, 0, 1.6);
aiGroup.userData = { home: new THREE.Vector3(-1.2, 0, 1.6), exploded: new THREE.Vector3(-2.1, 0, 2.4) };
const aiTower = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 0.65), matWhite);
aiTower.position.set(0, 0.55, 0); tag(aiTower, 'ai-processing-unit');
aiGroup.add(aiTower);
rootGroup.add(aiGroup);

// Ground plane
const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ color: 0x050b14, roughness: 0.85 }));
ground.rotation.x = -Math.PI / 2;
rootGroup.add(ground);
rootGroup.add(new THREE.GridHelper(12, 24, 0x0284c7, 0x1e293b));

// 3. GLTF Auto-Loading Check
const gltfLoader = new GLTFLoader();
gltfLoader.load('models/surgical_robot.glb', (gltf) => {
  rootGroup.visible = false;
  scene.add(gltf.scene);
  document.getElementById('hud-model').innerText = 'MODEL: models/surgical_robot.glb';
}, undefined, () => {
  console.log('Using Procedural CAED Model');
});

// 4. Interaction State
let isExploded = false;
let isHoloActive = true;
let activePreset = 'default';

// Component Directory Population
const compBtnsContainer = document.getElementById('component-buttons');
Object.keys(COMPONENTS).forEach(id => {
  const c = COMPONENTS[id];
  const btn = document.createElement('button');
  btn.className = 'component-btn';
  btn.innerHTML = `<span>${c.name}</span><span style="color:#64748b;">→</span>`;
  btn.onclick = () => selectComponent(id);
  compBtnsContainer.appendChild(btn);
});

function selectComponent(id) {
  const c = COMPONENTS[id];
  if (!c) return;
  document.getElementById('panel-title').innerText = c.name;
  document.getElementById('btn-deselect').style.display = 'block';
  document.getElementById('panel-body').innerHTML = `
    <div class="panel-card">
      <div class="kicker">Primary Function</div>
      <p style="color:#f8fafc;">“${c.function}”</p>
    </div>
    <div class="panel-card">
      <div class="kicker">Role in System</div>
      <p>${c.role}</p>
    </div>
    <div class="panel-card">
      <div class="kicker">Specifications</div>
      <p style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#38bdf8;">${c.specs}</p>
    </div>
  `;
}

document.getElementById('btn-deselect').onclick = () => {
  document.getElementById('panel-title').innerText = 'System Overview';
  document.getElementById('btn-deselect').style.display = 'none';
  location.reload();
};

// Raycasting click
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

window.addEventListener('pointerdown', (e) => {
  if (e.target !== canvas) return;
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(clickableMeshes, true);
  if (hits.length > 0) {
    const id = hits[0].object.userData.componentId;
    if (id) selectComponent(id);
  }
});

// Controls & View Mode buttons
let explosionTl = null;

function animateExplodedView(exploded) {
  if (window.gsap) {
    if (explosionTl) explosionTl.kill();
    explosionTl = window.gsap.timeline();

    if (exploded) {
      // Staggered forward dispersal
      armGroups.forEach((arm, i) => {
        explosionTl.to(arm.position, {
          x: arm.userData.exploded.x,
          y: arm.userData.exploded.y,
          z: arm.userData.exploded.z,
          duration: 1.3,
          ease: 'power3.out'
        }, 0.1 + i * 0.08);
      });

      explosionTl.to(holoGroup.position, {
        y: holoGroup.userData.exploded.y,
        duration: 1.2,
        ease: 'power2.out'
      }, 0.2);

      explosionTl.to(consoleGroup.position, {
        x: consoleGroup.userData.exploded.x,
        z: consoleGroup.userData.exploded.z,
        duration: 1.3,
        ease: 'power2.out'
      }, 0.25);

      explosionTl.to(aiGroup.position, {
        x: aiGroup.userData.exploded.x,
        z: aiGroup.userData.exploded.z,
        duration: 1.3,
        ease: 'power2.out'
      }, 0.25);

      explosionTl.to(tableGroup.position, {
        y: tableGroup.userData.exploded.y,
        duration: 1.1,
        ease: 'power2.out'
      }, 0.3);
    } else {
      // Staggered convergence back to home
      explosionTl.to(tableGroup.position, { x: 0, y: 0, z: 0, duration: 1.0, ease: 'power2.inOut' }, 0.0);
      explosionTl.to(consoleGroup.position, { x: 1.9, y: 0, z: 0.8, duration: 1.1, ease: 'power2.inOut' }, 0.05);
      explosionTl.to(aiGroup.position, { x: -1.2, y: 0, z: 1.6, duration: 1.1, ease: 'power2.inOut' }, 0.05);
      explosionTl.to(holoGroup.position, { x: 0, y: 0, z: 0, duration: 1.1, ease: 'power2.inOut' }, 0.1);
      armGroups.forEach((arm, i) => {
        explosionTl.to(arm.position, { x: 0, y: 0, z: 0, duration: 1.2, ease: 'power3.inOut' }, 0.12 + (3 - i) * 0.06);
      });
    }
  }
}

document.getElementById('btn-mode-normal').onclick = (e) => {
  isExploded = false;
  setActiveMode(e.target);
  animateExplodedView(false);
};
document.getElementById('btn-mode-exploded').onclick = (e) => {
  isExploded = true;
  setActiveMode(e.target);
  animateExplodedView(true);
};
document.getElementById('btn-mode-engineering').onclick = (e) => {
  setActiveMode(e.target);
  document.getElementById('hud-mode').innerText = 'MODE: CAED ENGINEERING';
};

function setActiveMode(activeBtn) {
  document.querySelectorAll('#control-dock .dock-btn').forEach(b => b.classList.remove('active'));
  activeBtn.classList.add('active');
  document.getElementById('hud-mode').innerText = isExploded ? 'MODE: EXPLODED VIEW' : 'MODE: NORMAL VIEW';
}

// Camera Preset buttons
document.getElementById('btn-cam-reset').onclick = () => setCam(3.6, 2.9, 4.0, 'DEFAULT');
document.getElementById('btn-cam-front').onclick = () => setCam(0.5, 2.0, 4.2, 'FRONT');
document.getElementById('btn-cam-side').onclick = () => setCam(4.8, 1.8, 0.0, 'SIDE');
document.getElementById('btn-cam-top').onclick = () => setCam(0.01, 6.2, 0.01, 'TOP');
document.getElementById('btn-cam-rotate').onclick = (e) => {
  controls.autoRotate = !controls.autoRotate;
  e.target.classList.toggle('active', controls.autoRotate);
};

function setCam(x, y, z, name) {
  camera.position.set(x, y, z);
  controls.target.set(0, 1.4, 0);
  document.getElementById('hud-preset').innerText = `PRESET: ${name}`;
}

// Hologram Controls
const btnToggleHolo = document.getElementById('btn-toggle-holo');
btnToggleHolo.onclick = () => {
  isHoloActive = !isHoloActive;
  holoField.visible = isHoloActive;
  holoLight.visible = isHoloActive;
  btnToggleHolo.innerText = isHoloActive ? 'HOLOGRAM ON' : 'HOLOGRAM OFF';
  btnToggleHolo.classList.toggle('active', isHoloActive);
};

document.querySelectorAll('.layer-item').forEach(item => {
  item.onclick = () => {
    const key = item.dataset.layer;
    if (holoLayers[key]) {
      holoLayers[key].visible = !holoLayers[key].visible;
      item.classList.toggle('active', holoLayers[key].visible);
      item.querySelector('span:last-child').innerText = holoLayers[key].visible ? '[ON]' : '[OFF]';
    }
  };
});

// Modals
document.getElementById('btn-open-workflow').onclick = () => {
  document.getElementById('modal-workflow').style.display = 'flex';
  document.getElementById('workflow-content').innerHTML = `
    <div style="display:flex; flex-direction:column; gap:10px;">
      <div>1. Patient Data Acquisition (CT/MRI Voxel Import)</div>
      <div>2. AI-Assisted Analysis (Neural Segmentation)</div>
      <div>3. 3D Anatomical Model Reconstruction (Polygonal Meshing)</div>
      <div>4. Holographic Visualization (Optical Waveguide Projection)</div>
      <div>5. Target & Critical Structure Identification (Margin & Risk Buffers)</div>
      <div style="color:#38bdf8;font-weight:600;">6. AI-Suggested Pathway Generation (Collision-Free Spline)</div>
      <div style="color:#34d399;font-weight:600;">7. Surgeon Verification (Mandatory Clinical Sign-off)</div>
      <div style="color:#e2e8f0;font-weight:600;">8. Robotic Assistance (Precision Tremor Filtered Execution)</div>
    </div>
  `;
};

document.getElementById('btn-open-ai').onclick = () => {
  document.getElementById('modal-ai').style.display = 'flex';
  document.getElementById('ai-content').innerHTML = `
    <div style="margin-bottom:12px; padding:10px; background:rgba(2,132,199,0.15); border:1px solid #0284c7; border-radius:8px;">
      <strong>“AI provides visualization and suggestions; the surgeon remains responsible for verification and decision-making.”</strong>
    </div>
    <p><strong>Input:</strong> Medical imaging / anatomical data (DICOM CT/MRI + 4K Stereo Endoscope)</p>
    <p><strong>Processing:</strong> Conceptual AI segmentation and deformable registration</p>
    <p><strong>Output:</strong> 3D anatomical visualization rendered on transparent display</p>
    <p><strong>Guidance:</strong> Target + critical structures + risk zone + suggested pathway</p>
    <p><strong>Decision:</strong> Surgeon verification through master console clutch</p>
  `;
};

document.querySelectorAll('.btn-close-modal').forEach(btn => {
  btn.onclick = () => {
    document.getElementById('modal-workflow').style.display = 'none';
    document.getElementById('modal-ai').style.display = 'none';
  };
});

// Animation Loop
window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  controls.update();

  // Pulse target lesion
  if (holoLayers.targetRegion) {
    const s = 1.0 + Math.sin(t * 4) * 0.08;
    holoLayers.targetRegion.scale.set(s, s, s);
  }

  renderer.render(scene, camera);
}
animate();
