import * as THREE from 'three';
import { ComponentId } from '../types';
import { createHologramScreenTexture } from './hologramTexture';
import { buildSurgeonConsoleWithSurgeon } from './surgeonAndConsole';
import { buildRealisticPatient, buildBrainTumorHologram } from './patientAndBrainHologram';
import {
  buildMriScannerSystem,
  buildHologramTargetMarkerAndReferenceLines,
} from './mriScannerSystem';

export interface RobotAssemblies {
  rootGroup: THREE.Group;
  patientTable: THREE.Group;
  roboticArms: THREE.Group[];
  instruments: THREE.Group[];
  holographicDisplay: THREE.Group;
  holoScreenMesh: THREE.Mesh;
  holoEdgeMesh: THREE.Mesh;
  holoOriginalTexture: THREE.CanvasTexture;
  medicalCamera: THREE.Group;
  surgeonConsole: THREE.Group;
  aiProcessingUnit: THREE.Group;
  holographicGuidanceGroup: THREE.Group;
  hologramScanPlane: THREE.Mesh;
  hologramLayers: {
    anatomy: THREE.Group;
    targetRegion: THREE.Group;
    criticalStructures: THREE.Group;
    riskZone: THREE.Group;
    suggestedPathway: THREE.Group;
    targetMarker?: THREE.Group;
    referenceLines?: THREE.Group;
  };
  clickableMeshes: THREE.Mesh[];
  guideLinesGroup: THREE.Group;
  caedAxesGroup: THREE.Group;
  surgeonDetails?: {
    masterLeftGrip: THREE.Group;
    masterRightGrip: THREE.Group;
    surgeonLeftHand: THREE.Group;
    surgeonRightHand: THREE.Group;
  };
  projectedPointLight?: THREE.PointLight;
  projectedSpotLight?: THREE.SpotLight;
  mriScanner?: THREE.Group;
  mriAiModule?: THREE.Group;
  updateMriAnimation?: (
    elapsedTime: number,
    isScanning: boolean,
    scanProgress: number,
    camera?: THREE.Camera
  ) => void;
  updateTargetMarker?: (elapsedTime: number, visible: boolean) => void;
}

export function buildProceduralSurgicalSuite(): RobotAssemblies {
  const rootGroup = new THREE.Group();
  rootGroup.name = 'SurgicalSuiteRoot';

  const clickableMeshes: THREE.Mesh[] = [];

  // Reusable materials
  const matWhiteEnamel = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.25,
    metalness: 0.1,
  });

  const matGraphiteMetal = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.35,
    metalness: 0.7,
  });

  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.1,
    metalness: 0.9,
  });

  const matCyanAccent = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.5,
    roughness: 0.3,
  });

  const matMedicalBed = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.4,
    metalness: 0.05,
  });

  const matSurgicalDrape = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.8,
  });

  const matCableConduit = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.6,
    metalness: 0.2,
  });

  // Helper to tag meshes for raycasting
  const tagClickable = (mesh: THREE.Mesh, id: ComponentId, name: string) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData = { componentId: id, componentName: name };
    clickableMeshes.push(mesh);
  };

  // Helper to create joint coordinate axis for CAED mode
  const caedAxesGroup = new THREE.Group();
  caedAxesGroup.name = 'CaedAxesGroup';
  caedAxesGroup.visible = false;

  const addCaedAxis = (pos: THREE.Vector3, size = 0.2) => {
    const axes = new THREE.AxesHelper(size);
    axes.position.copy(pos);
    caedAxesGroup.add(axes);
  };

  // -------------------------------------------------------------
  // 1. PATIENT OPERATING TABLE
  // -------------------------------------------------------------
  const patientTable = new THREE.Group();
  patientTable.name = 'PatientTableAssembly';
  patientTable.userData = {
    componentId: 'patient-table' as ComponentId,
    componentName: 'Articulated Operating Table',
    homePosition: new THREE.Vector3(0, 0, 0),
    explodedOffset: new THREE.Vector3(0, -0.6, 0),
  };

  // Table base chassis
  const baseGeom = new THREE.BoxGeometry(1.4, 0.2, 2.6);
  const baseMesh = new THREE.Mesh(baseGeom, matGraphiteMetal);
  baseMesh.position.set(0, 0.1, 0);
  tagClickable(baseMesh, 'patient-table', 'Operating Table Base');
  patientTable.add(baseMesh);

  // Castor wheels
  const castorPositions = [
    [-0.6, 0.06, -1.1],
    [0.6, 0.06, -1.1],
    [-0.6, 0.06, 1.1],
    [0.6, 0.06, 1.1],
  ];
  castorPositions.forEach(([x, y, z]) => {
    const castorGeom = new THREE.CylinderGeometry(0.06, 0.06, 0.08, 16);
    castorGeom.rotateZ(Math.PI / 2);
    const castor = new THREE.Mesh(castorGeom, matGraphiteMetal);
    castor.position.set(x, y, z);
    patientTable.add(castor);
  });

  // Central hydraulic column (telescoping pedestal)
  const columnOuter = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.6, 0.9), matWhiteEnamel);
  columnOuter.position.set(0, 0.5, 0);
  tagClickable(columnOuter, 'patient-table', 'Hydraulic Pedestal Column');
  patientTable.add(columnOuter);

  const columnPiston = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 24), matChrome);
  columnPiston.position.set(0, 0.9, 0);
  patientTable.add(columnPiston);

  // Table top bed structure
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.1, 2.5), matWhiteEnamel);
  bedFrame.position.set(0, 1.15, 0);
  tagClickable(bedFrame, 'patient-table', 'Table Articulation Subframe');
  patientTable.add(bedFrame);

  // Side accessory rails
  const railGeom = new THREE.CylinderGeometry(0.015, 0.015, 2.3, 12);
  railGeom.rotateX(Math.PI / 2);
  const leftRail = new THREE.Mesh(railGeom, matChrome);
  leftRail.position.set(-0.58, 1.15, 0);
  const rightRail = new THREE.Mesh(railGeom, matChrome);
  rightRail.position.set(0.58, 1.15, 0);
  patientTable.add(leftRail, rightRail);

  // Segmented mattress cushions (head end accommodates the dedicated gel head cradle)
  const torsoCushion = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 1.0), matMedicalBed);
  torsoCushion.position.set(0, 1.25, -0.15);
  const legCushion = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.9), matMedicalBed);
  legCushion.position.set(0, 1.25, 0.80);
  tagClickable(torsoCushion, 'patient-table', 'Patient Mattress');
  patientTable.add(torsoCushion, legCushion);

  // 1. Realistic 3D Human Patient lying naturally supine on operating table
  // with natural anatomy, realistic skin, closed eyes, and sterile surgical draping
  const patientGroup = buildRealisticPatient(tagClickable);
  patientTable.add(patientGroup);

  rootGroup.add(patientTable);

  // -------------------------------------------------------------
  // 2. ROBOTIC CART & GANTRY BASE (TOWER ARCHITECTURE)
  // Positioned laterally by the patient's side, keeping line-of-sight
  // to the overhead holographic monitor 100% unobstructed
  // -------------------------------------------------------------
  const robotBaseGroup = new THREE.Group();
  robotBaseGroup.name = 'RobotBaseCart';
  robotBaseGroup.position.set(-1.65, 0, -0.42);

  // Base cart chassis
  const cartChassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.42, 1.15), matWhiteEnamel);
  cartChassis.position.set(0, 0.21, 0);
  tagClickable(cartChassis, 'robotic-arm', 'Robot Base Cart');
  robotBaseGroup.add(cartChassis);

  // Lower skirt / bumper
  const cartSkirt = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.10, 1.22), matGraphiteMetal);
  cartSkirt.position.set(0, 0.05, 0);
  robotBaseGroup.add(cartSkirt);

  // Main vertical column / mast
  const columnGeom = new THREE.CylinderGeometry(0.20, 0.24, 1.45, 32);
  const mastColumn = new THREE.Mesh(columnGeom, matWhiteEnamel);
  mastColumn.position.set(0, 1.0, 0);
  tagClickable(mastColumn, 'robotic-arm', 'Robotic Boom Mast');
  robotBaseGroup.add(mastColumn);

  // Chrome telescopic collar
  const mastCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.16, 32), matChrome);
  mastCollar.position.set(0, 1.58, 0);
  robotBaseGroup.add(mastCollar);

  // Turret crown hub where 4 arms originate (positioned below the screen at Y = 1.68)
  const turretHub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.28, 32), matGraphiteMetal);
  turretHub.position.set(0, 1.68, 0);
  tagClickable(turretHub, 'robotic-arm', 'Articulated Turret Hub');
  robotBaseGroup.add(turretHub);

  // Cyan status ring around turret hub
  const statusRing = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.016, 16, 48), matCyanAccent);
  statusRing.rotation.x = Math.PI / 2;
  statusRing.position.set(0, 1.68, 0);
  robotBaseGroup.add(statusRing);

  // Interactive touchscreen monitor attached to the robot tower
  const towerScreenArm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 16), matChrome);
  towerScreenArm.position.set(0, 1.35, 0.42);
  towerScreenArm.rotation.x = Math.PI / 3.2;
  robotBaseGroup.add(towerScreenArm);

  // Interactive touchscreen monitor attached to the robot tower
  const towerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.30, 0.035), matGraphiteMetal);
  towerScreen.position.set(0, 1.48, 0.58);
  towerScreen.rotation.x = -Math.PI / 8;
  const towerScreenGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.26), matCyanAccent);
  towerScreenGlass.position.set(0, 1.48, 0.598);
  towerScreenGlass.rotation.x = -Math.PI / 8;
  robotBaseGroup.add(towerScreen, towerScreenGlass);

  // -------------------------------------------------------------
  // LONG HORIZONTAL ROBOTIC ARM / SETUP BOOM
  // Extending across the scene from the side-mounted patient cart
  // (Preserves original side-mounted robotic system from Reference Image 1)
  // -------------------------------------------------------------
  const boomPivotHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 24), matGraphiteMetal);
  boomPivotHub.position.set(0, 1.80, 0);
  tagClickable(boomPivotHub, 'robotic-arm', 'Robotic Setup Boom Turret Pivot');
  robotBaseGroup.add(boomPivotHub);

  const boomPivotRing = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.012, 12, 32), matCyanAccent);
  boomPivotRing.position.set(0, 1.80, 0);
  boomPivotRing.rotation.x = Math.PI / 2;
  robotBaseGroup.add(boomPivotRing);

  // Long horizontal boom beam extending horizontally across the scene (+X toward center)
  // Reaches from the side cart across above the table while keeping holographic screen 100% visible
  const boomLength = 1.72;
  const boomBeamGeom = new THREE.BoxGeometry(boomLength, 0.14, 0.16);
  const horizontalBoom = new THREE.Mesh(boomBeamGeom, matWhiteEnamel);
  horizontalBoom.position.set(boomLength / 2 + 0.08, 1.80, -0.10);
  tagClickable(horizontalBoom, 'robotic-arm', 'Robotic Horizontal Setup Boom Arm');
  robotBaseGroup.add(horizontalBoom);

  // Lower chrome linear carriage guide rails running along the bottom of the horizontal arm
  const boomRailGeom = new THREE.BoxGeometry(boomLength - 0.04, 0.025, 0.12);
  const lowerRail = new THREE.Mesh(boomRailGeom, matChrome);
  lowerRail.position.set(boomLength / 2 + 0.08, 1.72, -0.10);
  robotBaseGroup.add(lowerRail);

  // Upper cable conduit trough along top of horizontal arm
  const troughGeom = new THREE.BoxGeometry(boomLength - 0.04, 0.025, 0.06);
  const upperTrough = new THREE.Mesh(troughGeom, matGraphiteMetal);
  upperTrough.position.set(boomLength / 2 + 0.08, 1.88, -0.10);
  robotBaseGroup.add(upperTrough);

  // Glowing cyan optical status line along the front face of the horizontal arm
  const statusLineGeom = new THREE.PlaneGeometry(boomLength - 0.06, 0.018);
  const statusLine = new THREE.Mesh(statusLineGeom, matCyanAccent);
  statusLine.position.set(boomLength / 2 + 0.08, 1.80, -0.018);
  robotBaseGroup.add(statusLine);

  // Distal end cap / safety bumper at the tip of the horizontal arm
  const boomEndCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.16, 20), matGraphiteMetal);
  boomEndCap.position.set(boomLength + 0.08, 1.80, -0.10);
  boomEndCap.rotation.z = Math.PI / 2;
  robotBaseGroup.add(boomEndCap);

  // Umbilical flexible cable bundle from vertical mast up to horizontal boom
  const boomUmbilicalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.65, 0.18),
    new THREE.Vector3(0.18, 1.74, 0.10),
    new THREE.Vector3(0.55, 1.82, -0.05),
    new THREE.Vector3(1.10, 1.82, -0.08),
  ]);
  const boomUmbilical = new THREE.Mesh(
    new THREE.TubeGeometry(boomUmbilicalCurve, 24, 0.024, 12, false),
    matCableConduit
  );
  robotBaseGroup.add(boomUmbilical);

  // Carriage mounting collars along the horizontal boom for each arm
  const carriageXPositions = [0.95, 1.25, 1.55, 1.81];
  carriageXPositions.forEach((cx, i) => {
    const carriage = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.17, 0.19), matGraphiteMetal);
    carriage.position.set(cx, 1.80, -0.10);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), matChrome);
    collar.position.set(cx, 1.80, -0.18);
    collar.rotation.x = Math.PI / 2;
    robotBaseGroup.add(carriage, collar);
  });

  rootGroup.add(robotBaseGroup);

  // -------------------------------------------------------------
  // 3. FOUR ARTICULATED ROBOTIC ARMS & INSTRUMENTS
  // Mounted along the long horizontal arm from the side cart
  // Positioned below the holographic screen to keep it 100% visible
  // -------------------------------------------------------------
  const roboticArms: THREE.Group[] = [];
  const instruments: THREE.Group[] = [];
  let medicalCameraGroup: THREE.Group | null = null;

  // Arm 1: Left Instrument (Bipolar Forceps)
  // Arm 2: Center-Left 3D Optical Endoscope / Medical Camera
  // Arm 3: Center-Right Monopolar Curved Scissors
  // Arm 4: Right Auxiliary Retractor
  const armConfigs = [
    {
      index: 1,
      name: 'Robotic Arm 1 (Bipolar Forceps)',
      isCamera: false,
      toolName: 'EndoWrist Bipolar Forceps',
      shoulderPos: new THREE.Vector3(-0.70, 1.80, -0.54),
      elbowPos: new THREE.Vector3(-0.52, 1.74, -0.70),
      wristPos: new THREE.Vector3(-0.25, 1.62, -0.78),
      reachTarget: new THREE.Vector3(-0.08, 1.53, -0.86),
      armOffset: new THREE.Vector3(-0.5, 0.35, -0.25),
      toolOffset: new THREE.Vector3(-0.3, -0.2, -0.2),
    },
    {
      index: 2,
      name: 'Robotic Arm 2 (Stereo 3D Endoscope)',
      isCamera: true,
      toolName: 'Dual-Lens 3D Optical Endoscope',
      shoulderPos: new THREE.Vector3(-0.40, 1.82, -0.52),
      elbowPos: new THREE.Vector3(-0.26, 1.76, -0.68),
      wristPos: new THREE.Vector3(-0.11, 1.64, -0.80),
      reachTarget: new THREE.Vector3(-0.03, 1.56, -0.87),
      armOffset: new THREE.Vector3(-0.25, 0.45, -0.15),
      toolOffset: new THREE.Vector3(-0.15, -0.2, -0.2),
    },
    {
      index: 3,
      name: 'Robotic Arm 3 (Monopolar Scissors)',
      isCamera: false,
      toolName: 'EndoWrist Monopolar Curved Scissors',
      shoulderPos: new THREE.Vector3(-0.10, 1.82, -0.52),
      elbowPos: new THREE.Vector3(0.08, 1.76, -0.68),
      wristPos: new THREE.Vector3(0.11, 1.64, -0.80),
      reachTarget: new THREE.Vector3(0.03, 1.56, -0.87),
      armOffset: new THREE.Vector3(0.25, 0.45, -0.15),
      toolOffset: new THREE.Vector3(0.15, -0.2, -0.2),
    },
    {
      index: 4,
      name: 'Robotic Arm 4 (Auxiliary Retractor)',
      isCamera: false,
      toolName: 'EndoWrist Tissue Retractor',
      shoulderPos: new THREE.Vector3(0.16, 1.80, -0.54),
      elbowPos: new THREE.Vector3(0.36, 1.74, -0.70),
      wristPos: new THREE.Vector3(0.25, 1.62, -0.78),
      reachTarget: new THREE.Vector3(0.08, 1.53, -0.86),
      armOffset: new THREE.Vector3(0.5, 0.35, -0.25),
      toolOffset: new THREE.Vector3(0.3, -0.2, -0.2),
    },
  ];

  armConfigs.forEach((cfg) => {
    const armGroup = new THREE.Group();
    armGroup.name = `RoboticArm_${cfg.index}`;
    armGroup.userData = {
      componentId: (cfg.isCamera ? 'medical-camera' : 'robotic-arm') as ComponentId,
      componentName: cfg.name,
      homePosition: new THREE.Vector3(0, 0, 0),
      explodedOffset: cfg.armOffset,
    };

    // Shoulder joint mounted along the horizontal setup boom
    const shoulderPos = cfg.shoulderPos;
    const isLeftSide = shoulderPos.x < 0;

    const shoulderJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.15, 24), matGraphiteMetal);
    shoulderJoint.position.copy(shoulderPos);
    shoulderJoint.rotation.x = Math.PI / 2;
    tagClickable(shoulderJoint, cfg.isCamera ? 'medical-camera' : 'robotic-arm', `${cfg.name} Shoulder Pivot`);
    armGroup.add(shoulderJoint);

    addCaedAxis(shoulderPos);

    // Cyan joint ring
    const jRing = new THREE.Mesh(new THREE.TorusGeometry(0.092, 0.008, 12, 32), matCyanAccent);
    jRing.position.copy(shoulderPos);
    jRing.rotation.x = Math.PI / 2;
    armGroup.add(jRing);

    // Elbow position routed below the screen and toward surgical target
    const elbowPos = cfg.elbowPos;

    // Bicep link from shoulder down the side of the screen to elbow
    const bicepCurve = new THREE.LineCurve3(shoulderPos, elbowPos);
    const bicepGeom = new THREE.TubeGeometry(bicepCurve, 16, 0.060, 16, false);
    const bicepMesh = new THREE.Mesh(bicepGeom, matWhiteEnamel);
    tagClickable(bicepMesh, cfg.isCamera ? 'medical-camera' : 'robotic-arm', `${cfg.name} Upper Link`);
    armGroup.add(bicepMesh);

    // Elbow Joint Hub
    const elbowHub = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 20), matGraphiteMetal);
    elbowHub.position.copy(elbowPos);
    tagClickable(elbowHub, cfg.isCamera ? 'medical-camera' : 'robotic-arm', `${cfg.name} Elbow Articulation`);
    armGroup.add(elbowHub);
    addCaedAxis(elbowPos);

    // Forearm link from elbow angling below the screen to wrist
    const forearmCurve = new THREE.LineCurve3(elbowPos, cfg.wristPos);
    const forearmGeom = new THREE.TubeGeometry(forearmCurve, 16, 0.052, 16, false);
    const forearmMesh = new THREE.Mesh(forearmGeom, matWhiteEnamel);
    tagClickable(forearmMesh, cfg.isCamera ? 'medical-camera' : 'robotic-arm', `${cfg.name} Forearm`);
    armGroup.add(forearmMesh);

    // Wrist gimbal / carriage hub at wristPos
    const wristGimbal = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.11, 20), matGraphiteMetal);
    wristGimbal.position.copy(cfg.wristPos);
    tagClickable(wristGimbal, cfg.isCamera ? 'medical-camera' : 'robotic-arm', `${cfg.name} Wrist Gimbal`);
    armGroup.add(wristGimbal);
    addCaedAxis(cfg.wristPos);

    // Flexible cable conduit along joints
    const cableCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(shoulderPos.x + (isLeftSide ? -0.05 : 0.05), shoulderPos.y - 0.04, shoulderPos.z),
      new THREE.Vector3(elbowPos.x + (isLeftSide ? -0.06 : 0.06), elbowPos.y - 0.02, elbowPos.z - 0.02),
      new THREE.Vector3(cfg.wristPos.x + (isLeftSide ? -0.03 : 0.03), cfg.wristPos.y + 0.05, cfg.wristPos.z),
    ]);
    const cableGeom = new THREE.TubeGeometry(cableCurve, 24, 0.015, 12, false);
    const cableMesh = new THREE.Mesh(cableGeom, matCableConduit);
    armGroup.add(cableMesh);

    // -------------------------------------------------------------
    // INSTRUMENT ASSEMBLY (Trocar collar + slender chrome shaft + tip)
    // -------------------------------------------------------------
    const instGroup = new THREE.Group();
    instGroup.name = `Instrument_${cfg.index}`;
    instGroup.userData = {
      componentId: (cfg.isCamera ? 'medical-camera' : 'surgical-instrument') as ComponentId,
      componentName: cfg.toolName,
      homePosition: new THREE.Vector3(0, 0, 0),
      explodedOffset: cfg.toolOffset,
    };

    // Calculate exact vector from wrist to reachTarget
    const dirVec = new THREE.Vector3().subVectors(cfg.reachTarget, cfg.wristPos);
    const shaftDist = dirVec.length();
    const unitDir = dirVec.clone().normalize();
    const shaftOrientation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), unitDir);

    // Conical trocar collar mount (white/graphite robotic sleeve)
    const trocarCollarGeom = new THREE.CylinderGeometry(0.038, 0.048, 0.12, 16);
    const trocarMount = new THREE.Mesh(trocarCollarGeom, matWhiteEnamel);
    trocarMount.position.copy(cfg.wristPos);
    trocarMount.quaternion.copy(shaftOrientation);
    tagClickable(trocarMount, cfg.isCamera ? 'medical-camera' : 'surgical-instrument', `${cfg.toolName} Trocar Sleeve`);
    instGroup.add(trocarMount);

    // Dark graphite rim ring on trocar collar
    const collarRimGeom = new THREE.CylinderGeometry(0.040, 0.040, 0.025, 16);
    const collarRim = new THREE.Mesh(collarRimGeom, matGraphiteMetal);
    collarRim.position.copy(cfg.wristPos).addScaledVector(unitDir, 0.035);
    collarRim.quaternion.copy(shaftOrientation);
    instGroup.add(collarRim);

    // Slender stainless steel instrument shaft mathematically positioned between wrist & target
    const shaftMid = new THREE.Vector3().addVectors(cfg.wristPos, cfg.reachTarget).multiplyScalar(0.5);
    const shaftGeom = new THREE.CylinderGeometry(0.008, 0.008, shaftDist - 0.05, 16);
    const shaftMesh = new THREE.Mesh(shaftGeom, matChrome);
    shaftMesh.position.copy(shaftMid);
    shaftMesh.quaternion.copy(shaftOrientation);
    tagClickable(shaftMesh, cfg.isCamera ? 'medical-camera' : 'surgical-instrument', `${cfg.toolName} Shaft`);
    instGroup.add(shaftMesh);

    // End-effector tip positioned right at reachTarget
    if (cfg.isCamera) {
      // Dual-Lens 3D Optical Endoscope Camera Head
      const camHead = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.013, 0.045, 16), matGraphiteMetal);
      camHead.position.copy(cfg.reachTarget);
      camHead.quaternion.copy(shaftOrientation);
      tagClickable(camHead, 'medical-camera', '3D Stereo Endoscope Optical Head');
      instGroup.add(camHead);

      // Dual glass lenses
      const lens1 = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 12, 12), matCyanAccent);
      lens1.position.copy(cfg.reachTarget).add(new THREE.Vector3(-0.005, -0.012, 0));
      const lens2 = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 12, 12), matCyanAccent);
      lens2.position.copy(cfg.reachTarget).add(new THREE.Vector3(0.005, -0.012, 0));
      instGroup.add(lens1, lens2);

      // Optical LED illumination ring
      const ledRing = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.002, 8, 20), matCyanAccent);
      ledRing.position.copy(cfg.reachTarget);
      ledRing.quaternion.copy(shaftOrientation);
      instGroup.add(ledRing);

      medicalCameraGroup = instGroup;
    } else {
      // Micro-surgical forceps / scissors jaws
      const jawGroup = new THREE.Group();
      jawGroup.position.copy(cfg.reachTarget);
      jawGroup.quaternion.copy(shaftOrientation);

      const jaw1 = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.028, 0.008), matChrome);
      jaw1.position.set(-0.004, -0.012, 0);
      jaw1.rotation.z = 0.22;
      const jaw2 = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.028, 0.008), matChrome);
      jaw2.position.set(0.004, -0.012, 0);
      jaw2.rotation.z = -0.22;
      jawGroup.add(jaw1, jaw2);

      tagClickable(jaw1, 'surgical-instrument', `${cfg.toolName} Micro-Jaw`);
      instGroup.add(jawGroup);
    }

    armGroup.add(instGroup);
    roboticArms.push(armGroup);
    instruments.push(instGroup);
    rootGroup.add(armGroup);
  });

  // -------------------------------------------------------------
  // 4. OVERHEAD HOLOGRAPHIC DISPLAY SCREEN
  // Suspended from an overhead rear ceiling/track mount, positioned
  // at Y = 2.75 so the entire screen is fully visible and unobstructed
  // -------------------------------------------------------------
  const holographicDisplay = new THREE.Group();
  holographicDisplay.name = 'HolographicDisplayAssembly';
  holographicDisplay.userData = {
    componentId: 'holographic-display' as ComponentId,
    componentName: 'Overhead Holographic Display',
    homePosition: new THREE.Vector3(0, 0, 0),
    explodedOffset: new THREE.Vector3(0, 1.2, 0),
  };

  // Overhead ceiling track mount plate
  const ceilingPlate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.4), matGraphiteMetal);
  ceilingPlate.position.set(0, 3.65, -0.92);
  holographicDisplay.add(ceilingPlate);

  // Vertical telescopic suspension boom descending behind the monitor
  const suspensionColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.45, 16), matChrome);
  suspensionColumn.position.set(0, 3.42, -0.92);
  holographicDisplay.add(suspensionColumn);

  // Monitor mounting pivot joint and rear bracket (located BEHIND the monitor, never in front)
  const mountJoint = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 16), matGraphiteMetal);
  mountJoint.position.set(0, 3.22, -0.90);
  holographicDisplay.add(mountJoint);

  const rearBracket = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.08), matGraphiteMetal);
  rearBracket.position.set(0, 3.16, -0.88);
  holographicDisplay.add(rearBracket);

  // Hologram screen bezel frame matching wide rectangular proportions (2.5m x 1.08m, 2.31:1)
  const holoFrameWidth = 2.5;
  const holoFrameHeight = 1.08;
  const screenElevation = 2.75;
  const screenZ = -0.85;
  const screenTilt = Math.PI / 30; // 6° downward tilt toward surgeon & camera

  const holoFrame = new THREE.Mesh(
    new THREE.BoxGeometry(holoFrameWidth + 0.05, holoFrameHeight + 0.05, 0.035),
    matGraphiteMetal
  );
  holoFrame.position.set(0, screenElevation, screenZ);
  holoFrame.rotation.x = screenTilt;
  tagClickable(holoFrame, 'holographic-display', '3D Holographic Guidance Monitor Chassis');
  holographicDisplay.add(holoFrame);

  // Cyan glowing edge frame (dedicated material so monitor power-off doesn't affect other accents)
  const holoEdgeMat = matCyanAccent.clone();
  const holoEdge = new THREE.Mesh(
    new THREE.BoxGeometry(holoFrameWidth + 0.07, holoFrameHeight + 0.07, 0.015),
    holoEdgeMat
  );
  holoEdge.position.set(0, screenElevation, screenZ);
  holoEdge.rotation.x = screenTilt;
  holographicDisplay.add(holoEdge);

  // High-Resolution 3D Brain Tumor Registration & Navigation HUD Texture
  const holoTexture = createHologramScreenTexture();
  const holoMat = new THREE.MeshBasicMaterial({
    map: holoTexture,
    transparent: true,
    opacity: 0.98,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const holoScreen = new THREE.Mesh(new THREE.PlaneGeometry(holoFrameWidth, holoFrameHeight), holoMat);
  holoScreen.position.set(0, screenElevation, screenZ + 0.02);
  holoScreen.rotation.x = screenTilt;
  tagClickable(holoScreen, 'holographic-display', '3D Brain Anatomical Guidance HUD');
  holographicDisplay.add(holoScreen);

  rootGroup.add(holographicDisplay);

  // -------------------------------------------------------------
  // 5. VOLUMETRIC 3D BRAIN TUMOR HOLOGRAPHIC GUIDANCE GEOMETRY
  // Positioned directly above the patient's head on the operating table
  // with projected cyan lighting illuminating the cranial site
  // -------------------------------------------------------------
  const holoData = buildBrainTumorHologram();
  const holographicGuidanceGroup = holoData.holographicGuidanceGroup;
  const rawHoloLayers = holoData.hologramLayers;
  const hologramScanPlane = holoData.hologramScanPlane;
  const projectedPointLight = holoData.projectedPointLight;
  const projectedSpotLight = holoData.projectedSpotLight;

  // Add 3D Stereotactic Target Marker and Anatomical Reference Lines to Hologram
  const targetAndRef = buildHologramTargetMarkerAndReferenceLines();
  holographicGuidanceGroup.add(targetAndRef.targetMarkerGroup);
  holographicGuidanceGroup.add(targetAndRef.referenceLinesGroup);

  const hologramLayers = {
    ...rawHoloLayers,
    targetMarker: targetAndRef.targetMarkerGroup,
    referenceLines: targetAndRef.referenceLinesGroup,
  };

  rootGroup.add(holographicGuidanceGroup);
  rootGroup.add(projectedPointLight);
  rootGroup.add(projectedSpotLight);
  rootGroup.add(projectedSpotLight.target);

  // -------------------------------------------------------------
  // 6. SURGEON MASTER CONSOLE WITH REALISTIC SEATED SURGEON
  // -------------------------------------------------------------
  const surgeonConsoleData = buildSurgeonConsoleWithSurgeon(tagClickable);
  const surgeonConsole = surgeonConsoleData.consoleGroup;
  rootGroup.add(surgeonConsole);

  // -------------------------------------------------------------
  // 7. AI PROCESSING & CONTROL TOWER UNIT
  // -------------------------------------------------------------
  const aiProcessingUnit = new THREE.Group();
  aiProcessingUnit.name = 'AiProcessingUnitAssembly';
  aiProcessingUnit.position.set(-1.2, 0, 1.6);
  aiProcessingUnit.userData = {
    componentId: 'ai-processing-unit' as ComponentId,
    componentName: 'AI Processing & Guidance Tower',
    homePosition: new THREE.Vector3(-1.2, 0, 1.6),
    explodedOffset: new THREE.Vector3(-0.9, 0, 0.8),
  };

  // Mobile tower cabinet
  const towerGeom = new THREE.BoxGeometry(0.55, 1.05, 0.65);
  const towerMesh = new THREE.Mesh(towerGeom, matWhiteEnamel);
  towerMesh.position.set(0, 0.55, 0);
  tagClickable(towerMesh, 'ai-processing-unit', 'AI Compute Tower Enclosure');
  aiProcessingUnit.add(towerMesh);

  // Front glossy interface panel with status LEDs
  const frontGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.95), matGraphiteMetal);
  frontGlass.position.set(0, 0.55, 0.326);
  aiProcessingUnit.add(frontGlass);

  // Blue/Cyan AI status matrix
  for (let i = 0; i < 4; i++) {
    const ledBar = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.04), matCyanAccent);
    ledBar.position.set(0, 0.75 - i * 0.1, 0.328);
    aiProcessingUnit.add(ledBar);
  }

  // Ventilation grilles
  const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.25), matGraphiteMetal);
  grille.position.set(0, 0.25, 0.328);
  aiProcessingUnit.add(grille);

  // Umbilical conduit connecting AI tower to patient table / robot base
  const umbilicalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.2, -0.32),
    new THREE.Vector3(-0.2, 0.05, -0.8),
    new THREE.Vector3(-0.5, 0.05, -1.3),
  ]);
  const umbilicalTube = new THREE.Mesh(
    new THREE.TubeGeometry(umbilicalCurve, 16, 0.035, 12, false),
    matCableConduit
  );
  aiProcessingUnit.add(umbilicalTube);

  rootGroup.add(aiProcessingUnit);

  // -------------------------------------------------------------
  // 8. GROUND PLANE & CALIBRATION GRID (Spanning Dual Suite & 10m Separation)
  // -------------------------------------------------------------
  const floorGeom = new THREE.PlaneGeometry(28, 18);
  floorGeom.rotateX(-Math.PI / 2);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x050b14,
    roughness: 0.85,
    metalness: 0.15,
  });
  const floorMesh = new THREE.Mesh(floorGeom, floorMat);
  floorMesh.position.set(-5.0, -0.01, 0); // Centered across the 10-meter separation
  floorMesh.receiveShadow = true;
  rootGroup.add(floorMesh);

  // Calibration coordinate grid spanning 28m across both suites (1 unit = 1 meter)
  const gridHelper = new THREE.GridHelper(28, 28, 0x0284c7, 0x1e293b);
  gridHelper.position.set(-5.0, 0.001, 0);
  rootGroup.add(gridHelper);

  // 5.0-meter remote teleoperation perimeter arc line on operating room floor
  const arcCurve = new THREE.EllipseCurve(0, 0, 5.0, 5.0, 0.35, 1.25, false, 0);
  const arcPoints = arcCurve.getPoints(40).map((p) => new THREE.Vector3(p.x, 0.002, p.y));
  const arcGeom = new THREE.BufferGeometry().setFromPoints(arcPoints);
  const arcMat = new THREE.LineDashedMaterial({
    color: 0x0284c7,
    dashSize: 0.25,
    gapSize: 0.15,
    transparent: true,
    opacity: 0.5,
  });
  const arcLine = new THREE.Line(arcGeom, arcMat);
  arcLine.computeLineDistances();
  rootGroup.add(arcLine);

  // -------------------------------------------------------------
  // 8b. INTRAOPERATIVE 3.0T MRI SCANNER & INTEGRATED AI EDGE MODULE
  // Positioned exactly 10.0m from the patient operating table center
  // -------------------------------------------------------------
  const mriSystem = buildMriScannerSystem(tagClickable);
  rootGroup.add(mriSystem.mriGantryGroup);
  rootGroup.add(mriSystem.opticalConduitsGroup);
  rootGroup.add(mriSystem.dimensionLineGroup);

  // -------------------------------------------------------------
  // 9. EXPLODED VIEW GUIDE LINES GROUP
  // -------------------------------------------------------------
  const guideLinesGroup = new THREE.Group();
  guideLinesGroup.name = 'ExplodedGuideLines';
  guideLinesGroup.visible = false;
  rootGroup.add(guideLinesGroup);

  // Add CAED axes to root
  rootGroup.add(caedAxesGroup);

  return {
    rootGroup,
    patientTable,
    roboticArms,
    instruments,
    holographicDisplay,
    holoScreenMesh: holoScreen,
    holoEdgeMesh: holoEdge,
    holoOriginalTexture: holoTexture,
    medicalCamera: medicalCameraGroup || roboticArms[1],
    surgeonConsole,
    aiProcessingUnit,
    holographicGuidanceGroup,
    hologramScanPlane,
    hologramLayers,
    clickableMeshes,
    guideLinesGroup,
    caedAxesGroup,
    surgeonDetails: {
      masterLeftGrip: surgeonConsoleData.masterLeftGrip,
      masterRightGrip: surgeonConsoleData.masterRightGrip,
      surgeonLeftHand: surgeonConsoleData.surgeonLeftHand,
      surgeonRightHand: surgeonConsoleData.surgeonRightHand,
    },
    projectedPointLight,
    projectedSpotLight,
    mriScanner: mriSystem.mriGantryGroup,
    mriAiModule: mriSystem.mriAiModuleGroup,
    updateMriAnimation: mriSystem.updateAnimation,
    updateTargetMarker: targetAndRef.updateTargetMarker,
  };
}
