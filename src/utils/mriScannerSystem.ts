import * as THREE from 'three';
import { ComponentId } from '../types';

export interface MriScannerSystemResult {
  mriGantryGroup: THREE.Group;
  mriAiModuleGroup: THREE.Group;
  opticalConduitsGroup: THREE.Group;
  dimensionLineGroup: THREE.Group;
  dataPulsesGroup: THREE.Points;
  boreRingMesh: THREE.Mesh;
  laserAlignmentMesh: THREE.LineSegments;
  headCoilGroup: THREE.Group;
  mriPatientTableGroup: THREE.Group;
  dimBadge: THREE.Mesh;
  updateAnimation: (
    elapsedTime: number,
    isScanning: boolean,
    scanProgress: number,
    camera?: THREE.Camera
  ) => void;
}

export interface TargetMarkerAndRefLinesResult {
  targetMarkerGroup: THREE.Group;
  referenceLinesGroup: THREE.Group;
  targetReticle: THREE.Group;
  updateTargetMarker: (elapsedTime: number, visible: boolean) => void;
}

/**
 * Builds the high-field 3.0T Intraoperative MRI Scanner Station and its associated AI equipment:
 * - Positioned exactly 10.0 Three.js world units (meters) from the center of the patient operating table (0, 0, 0)
 * - MRI patient table accurately aligned with the scanner bore
 * - AI processing unit, MRI image monitor workstation, and control/power unit placed beside the scanner
 * - Precision 3D CAD dimension line labeled "10.0 m" between the MRI bore center (-10, 0) and the operating table center (0, 0)
 */
export function buildMriScannerSystem(
  tagClickable: (mesh: THREE.Mesh, id: ComponentId, name: string) => void
): MriScannerSystemResult {
  const mriGantryGroup = new THREE.Group();
  mriGantryGroup.name = 'MriScannerAssembly';

  // Positioned EXACTLY 10.0 meters (Three.js world units) horizontally from operating table center (0, 0, 0)
  // Measured from MRI bore center (-10.0, 1.38, 0.0) to operating table center (0.0, 1.15, 0.0)
  mriGantryGroup.position.set(-10.0, 0, 0);
  mriGantryGroup.rotation.y = Math.PI / 2; // Bore axis points along world X toward the operating table
  mriGantryGroup.userData = {
    componentId: 'mri-scanner' as ComponentId,
    componentName: 'Intraoperative 3.0T MRI Scanner Station (10.0m Distance)',
    homePosition: new THREE.Vector3(-10.0, 0, 0),
    explodedOffset: new THREE.Vector3(-1.8, 0, -0.6),
  };

  // Reusable PBR materials
  const matMriHousingWhite = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.18,
    metalness: 0.12,
  });

  const matMriHousingGraphite = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.28,
    metalness: 0.65,
  });

  const matBoreInterior = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
    metalness: 0.35,
  });

  const matCyanGlow = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.8,
    roughness: 0.2,
  });

  const matChrome = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.1,
    metalness: 0.92,
  });

  const matRailTrack = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.35,
    metalness: 0.8,
  });

  const matCushion = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.4,
    metalness: 0.05,
  });

  // -------------------------------------------------------------------------
  // 1. FLOOR PLINTH & VIBRATION ISOLATION BASE
  // -------------------------------------------------------------------------
  const plinthGeom = new THREE.BoxGeometry(2.6, 0.14, 2.8);
  const plinthMesh = new THREE.Mesh(plinthGeom, matMriHousingGraphite);
  plinthMesh.position.set(0, 0.07, 0);
  tagClickable(plinthMesh, 'mri-scanner', 'MRI Vibration Isolation Plinth');
  mriGantryGroup.add(plinthMesh);

  // Guide rails beneath gantry
  for (let r = -0.85; r <= 0.85; r += 1.7) {
    const railGeom = new THREE.BoxGeometry(0.12, 0.08, 3.6);
    const railMesh = new THREE.Mesh(railGeom, matRailTrack);
    railMesh.position.set(r, 0.14, 0.4);
    mriGantryGroup.add(railMesh);
  }

  // -------------------------------------------------------------------------
  // 2. MAIN CYLINDRICAL GANTRY HOUSING & BORE
  // Centered at local (0, 1.38, 0) -> World (-10.0, 1.38, 0.0)
  // -------------------------------------------------------------------------
  const gantryOuterRadius = 1.25;
  const gantryInnerBore = 0.48; // 96cm bore aperture
  const gantryLength = 1.75;
  const gantryElevation = 1.38; // Horizontal center of bore

  // Outer cylindrical shell
  const outerCylGeom = new THREE.CylinderGeometry(
    gantryOuterRadius,
    gantryOuterRadius,
    gantryLength,
    48,
    1,
    true
  );
  outerCylGeom.rotateX(Math.PI / 2);
  const outerShell = new THREE.Mesh(outerCylGeom, matMriHousingWhite);
  outerShell.position.set(0, gantryElevation, 0);
  tagClickable(outerShell, 'mri-scanner', 'Intraoperative MRI Superconducting Magnet Shielding');
  mriGantryGroup.add(outerShell);

  // Inner bore cylinder (hollow tunnel)
  const innerBoreGeom = new THREE.CylinderGeometry(
    gantryInnerBore,
    gantryInnerBore,
    gantryLength + 0.04,
    40,
    1,
    true
  );
  innerBoreGeom.rotateX(Math.PI / 2);
  const innerBore = new THREE.Mesh(innerBoreGeom, matBoreInterior);
  innerBore.position.set(0, gantryElevation, 0);
  mriGantryGroup.add(innerBore);

  // Front & rear circular faceplates
  const faceplateGeom = new THREE.RingGeometry(gantryInnerBore, gantryOuterRadius, 48);
  const frontFace = new THREE.Mesh(faceplateGeom, matMriHousingWhite);
  frontFace.position.set(0, gantryElevation, gantryLength / 2);
  tagClickable(frontFace, 'mri-scanner', 'MRI Gantry Front Bore Aperture');
  mriGantryGroup.add(frontFace);

  const rearFace = new THREE.Mesh(faceplateGeom, matMriHousingWhite);
  rearFace.position.set(0, gantryElevation, -gantryLength / 2);
  rearFace.rotation.y = Math.PI;
  mriGantryGroup.add(rearFace);

  // Front chamfer bezel
  const frontBezelGeom = new THREE.TorusGeometry(gantryOuterRadius - 0.02, 0.055, 16, 48);
  const frontBezel = new THREE.Mesh(frontBezelGeom, matMriHousingGraphite);
  frontBezel.position.set(0, gantryElevation, gantryLength / 2 + 0.01);
  mriGantryGroup.add(frontBezel);

  // Glowing bore status LED ring (pulses during scan)
  const boreRingGeom = new THREE.TorusGeometry(gantryInnerBore + 0.03, 0.022, 16, 48);
  const boreRingMat = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x00e5ff,
    emissiveIntensity: 1.2,
    roughness: 0.1,
  });
  const boreRingMesh = new THREE.Mesh(boreRingGeom, boreRingMat);
  boreRingMesh.position.set(0, gantryElevation, gantryLength / 2 + 0.015);
  mriGantryGroup.add(boreRingMesh);

  // Mid-bore acoustic gradient ring
  const midBoreRing = new THREE.Mesh(
    new THREE.TorusGeometry(gantryInnerBore - 0.01, 0.015, 12, 36),
    matCyanGlow
  );
  midBoreRing.position.set(0, gantryElevation, 0);
  mriGantryGroup.add(midBoreRing);

  // Cryogenic helium vent stack
  const cryoBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.35, 0.8), matMriHousingGraphite);
  cryoBox.position.set(0, gantryElevation + gantryOuterRadius + 0.14, -0.2);
  mriGantryGroup.add(cryoBox);

  const pipeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, gantryElevation + gantryOuterRadius + 0.28, -0.2),
    new THREE.Vector3(0, gantryElevation + gantryOuterRadius + 0.65, -0.2),
    new THREE.Vector3(0, gantryElevation + gantryOuterRadius + 0.65, -0.8),
  ]);
  const cryoPipe = new THREE.Mesh(new THREE.TubeGeometry(pipeCurve, 16, 0.05, 12, false), matChrome);
  mriGantryGroup.add(cryoPipe);

  // Laser alignment crosshairs inside bore
  const laserPositions = new Float32Array([
    0, gantryElevation + gantryInnerBore * 0.9, gantryLength / 2 - 0.1,
    0, gantryElevation - gantryInnerBore * 0.9, gantryLength / 2 - 0.1,
    -gantryInnerBore * 0.9, gantryElevation, gantryLength / 2 - 0.1,
    gantryInnerBore * 0.9, gantryElevation, gantryLength / 2 - 0.1,
    0, gantryElevation, gantryLength / 2,
    0, gantryElevation, gantryLength / 2 + 1.2,
  ]);
  const laserGeom = new THREE.BufferGeometry();
  laserGeom.setAttribute('position', new THREE.BufferAttribute(laserPositions, 3));
  const laserMat = new THREE.LineBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
  });
  const laserAlignmentMesh = new THREE.LineSegments(laserGeom, laserMat);
  mriGantryGroup.add(laserAlignmentMesh);

  // -------------------------------------------------------------------------
  // 3. MRI PATIENT TABLE (CORRECTLY ALIGNED WITH SCANNER BORE)
  // Perfectly centered along local Z axis extending out from the bore opening
  // -------------------------------------------------------------------------
  const mriPatientTableGroup = new THREE.Group();
  mriPatientTableGroup.name = 'MriPatientTableStation';

  // Table floor base pedestal (centered at X=0, along Z from 1.0m to 2.4m)
  const tableBaseGeom = new THREE.BoxGeometry(0.68, 0.22, 1.6);
  const tableBaseMesh = new THREE.Mesh(tableBaseGeom, matMriHousingGraphite);
  tableBaseMesh.position.set(0, 0.11, 1.8);
  tagClickable(tableBaseMesh, 'mri-scanner', 'MRI Patient Table Base');
  mriPatientTableGroup.add(tableBaseMesh);

  // Hydraulic lift pillar elevating table to bore entry height
  const liftPillarGeom = new THREE.CylinderGeometry(0.18, 0.22, 0.72, 20);
  const liftPillar = new THREE.Mesh(liftPillarGeom, matChrome);
  liftPillar.position.set(0, 0.58, 1.8);
  mriPatientTableGroup.add(liftPillar);

  // Table cantilever shuttle frame (extending from inside bore Z=0.45m to outer Z=2.65m)
  const bedFrameGeom = new THREE.BoxGeometry(0.58, 0.10, 2.2);
  const bedFrame = new THREE.Mesh(bedFrameGeom, matMriHousingWhite);
  // Tabletop surface at elevation 1.02m, matching the bottom arc of the 1.38m bore
  bedFrame.position.set(0, 0.98, 1.55);
  tagClickable(bedFrame, 'mri-scanner', 'Motorized MRI Patient Bed Shuttle');
  mriPatientTableGroup.add(bedFrame);

  // Patient memory-foam cushion pad
  const cushionGeom = new THREE.BoxGeometry(0.52, 0.06, 2.1);
  const cushionMesh = new THREE.Mesh(cushionGeom, matCushion);
  cushionMesh.position.set(0, 1.05, 1.55);
  mriPatientTableGroup.add(cushionMesh);

  // Side safety rails
  for (let s = -0.27; s <= 0.27; s += 0.54) {
    const railGeom = new THREE.CylinderGeometry(0.012, 0.012, 1.8, 12);
    railGeom.rotateX(Math.PI / 2);
    const sideRail = new THREE.Mesh(railGeom, matChrome);
    sideRail.position.set(s, 1.12, 1.65);
    mriPatientTableGroup.add(sideRail);
  }

  // 32-Channel Cranial RF Head Coil Array (aligned at head end, facing bore entrance)
  const headCoilGroup = new THREE.Group();
  headCoilGroup.name = 'MriHeadCoilAssembly';
  headCoilGroup.position.set(0, 1.08, 0.72);

  // Head coil cradle base
  const cradleMesh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.45), matMriHousingWhite);
  cradleMesh.position.set(0, 0, 0);
  headCoilGroup.add(cradleMesh);

  // Upper arched 32-channel phased array cage
  const cageGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.36, 20, 1, true, 0, Math.PI);
  cageGeom.rotateZ(Math.PI / 2);
  const cageMesh = new THREE.Mesh(
    cageGeom,
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.3,
      metalness: 0.2,
    })
  );
  cageMesh.position.set(0, 0.12, 0);
  tagClickable(cageMesh, 'mri-scanner', '32-Channel Cranial RF Head Coil Array');
  headCoilGroup.add(cageMesh);

  // Viewing window grid on top of head coil
  const coilGrid = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.02, 0.22),
    new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      wireframe: true,
    })
  );
  coilGrid.position.set(0, 0.28, 0);
  headCoilGroup.add(coilGrid);

  mriPatientTableGroup.add(headCoilGroup);
  mriGantryGroup.add(mriPatientTableGroup);

  // -------------------------------------------------------------------------
  // 4. AI PROCESSING UNIT (PLACED BESIDE THE SCANNER AT LOCAL X = 1.9, Z = 0.2)
  // -------------------------------------------------------------------------
  const mriAiModuleGroup = new THREE.Group();
  mriAiModuleGroup.name = 'MriAiProcessingModule';
  mriAiModuleGroup.position.set(1.9, 0, 0.2);
  mriAiModuleGroup.userData = {
    componentId: 'mri-ai-module' as ComponentId,
    componentName: 'MRI AI Edge Neural Processing Unit',
    homePosition: mriAiModuleGroup.position.clone(),
    explodedOffset: new THREE.Vector3(0.6, 0.3, 0),
  };

  // Main compute chassis standing on floor
  const aiBoxGeom = new THREE.BoxGeometry(0.55, 1.35, 0.65);
  const aiBoxMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.2,
    metalness: 0.85,
  });
  const aiBox = new THREE.Mesh(aiBoxGeom, aiBoxMat);
  aiBox.position.set(0, 0.675, 0);
  tagClickable(aiBox, 'mri-ai-module', 'MRI AI Edge Neural Accelerator Enclosure');
  mriAiModuleGroup.add(aiBox);

  // Lateral heatsink cooling fins
  for (let f = -0.5; f <= 0.5; f += 0.08) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.02, 0.62), matChrome);
    fin.position.set(0, 0.675 + f, 0);
    mriAiModuleGroup.add(fin);
  }

  // Front glowing LED telemetry array
  for (let bar = 0; bar < 6; bar++) {
    const ledBar = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.035), matCyanGlow);
    ledBar.position.set(0, 1.15 - bar * 0.08, 0.328);
    mriAiModuleGroup.add(ledBar);
  }

  // Live status telemetry display
  const miniScreenCanvas = document.createElement('canvas');
  miniScreenCanvas.width = 512;
  miniScreenCanvas.height = 256;
  const sCtx = miniScreenCanvas.getContext('2d')!;
  sCtx.fillStyle = '#020617';
  sCtx.fillRect(0, 0, 512, 256);
  sCtx.strokeStyle = '#00e5ff';
  sCtx.lineWidth = 4;
  sCtx.strokeRect(6, 6, 500, 244);
  sCtx.fillStyle = '#00e5ff';
  sCtx.font = 'bold 24px monospace';
  sCtx.fillText('AI RECON ENGINE v4.2', 24, 48);
  sCtx.fillStyle = '#10b981';
  sCtx.font = '20px monospace';
  sCtx.fillText('3.0T STREAM: ACTIVE', 24, 88);
  sCtx.fillText('DISTANCE: 10.0m ISOLATED', 24, 124);
  sCtx.fillStyle = '#f59e0b';
  sCtx.fillText('CLINICIAN REVIEW: REQUIRED', 24, 160);
  sCtx.fillStyle = '#94a3b8';
  sCtx.font = '16px monospace';
  sCtx.fillText('LATENCY: 12.8ms // K-SPACE RECON', 24, 204);

  const miniScreenTex = new THREE.CanvasTexture(miniScreenCanvas);
  miniScreenTex.colorSpace = THREE.SRGBColorSpace;
  const miniScreenMat = new THREE.MeshBasicMaterial({ map: miniScreenTex });
  const miniScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.22), miniScreenMat);
  miniScreen.position.set(0, 0.42, 0.328);
  tagClickable(miniScreen, 'mri-ai-module', 'AI Reconstruction Live Telemetry Display');
  mriAiModuleGroup.add(miniScreen);

  mriGantryGroup.add(mriAiModuleGroup);

  // -------------------------------------------------------------------------
  // 5. MRI IMAGE MONITOR WORKSTATION (BESIDE THE SCANNER AT LOCAL X = 1.9, Z = 1.5)
  // -------------------------------------------------------------------------
  const monitorWorkstationGroup = new THREE.Group();
  monitorWorkstationGroup.name = 'MriImageMonitorWorkstation';
  monitorWorkstationGroup.position.set(1.9, 0, 1.5);

  // Ergonomic workstation desk
  const deskMesh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 1.1), matMriHousingGraphite);
  deskMesh.position.set(0, 0.36, 0);
  tagClickable(deskMesh, 'mri-scanner', 'MRI Technologist Diagnostic Workstation Desk');
  monitorWorkstationGroup.add(deskMesh);

  // Dual medical diagnostic widescreen monitors on desktop
  const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.28, 12), matChrome);
  monStand.position.set(0, 0.86, 0);
  monitorWorkstationGroup.add(monStand);

  // Dual widescreen screens (Screen 1: Acquisition, Screen 2: AI Multi-Planar Reconstruction)
  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 512;
  screenCanvas.height = 256;
  const scCtx = screenCanvas.getContext('2d')!;
  scCtx.fillStyle = '#050c18';
  scCtx.fillRect(0, 0, 512, 256);
  scCtx.strokeStyle = '#00e5ff';
  scCtx.strokeRect(4, 4, 248, 248);
  scCtx.strokeRect(260, 4, 248, 248);
  scCtx.fillStyle = '#38bdf8';
  scCtx.font = 'bold 18px monospace';
  scCtx.fillText('T1-CE AXIAL SLICE', 16, 32);
  scCtx.fillText('AI TISSUE MAP', 276, 32);
  scCtx.fillStyle = '#10b981';
  scCtx.font = '14px monospace';
  scCtx.fillText('NORMAL TISSUE: 74.5%', 276, 68);
  scCtx.fillStyle = '#f97316';
  scCtx.fillText('EDEMA: 13.2%', 276, 96);
  scCtx.fillStyle = '#ff2a6d';
  scCtx.fillText('TUMOR CORE: DETECTED', 276, 124);
  scCtx.fillStyle = '#facc15';
  scCtx.fillText('REVIEW: REQUIRED', 276, 152);

  const screenTex = new THREE.CanvasTexture(screenCanvas);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const dualMon = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.38, 0.95),
    new THREE.MeshBasicMaterial({ map: screenTex })
  );
  dualMon.position.set(-0.06, 1.05, 0);
  dualMon.rotation.y = -Math.PI / 16;
  tagClickable(dualMon, 'mri-scanner', 'MRI Dual Diagnostic Image Monitor');
  monitorWorkstationGroup.add(dualMon);

  // Keyboard and trackball console tray
  const kbTray = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.65), matMriHousingWhite);
  kbTray.position.set(-0.18, 0.74, 0);
  monitorWorkstationGroup.add(kbTray);

  // Technologist ergonomic chair
  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 16), matChrome);
  chairBase.position.set(-0.65, 0.02, 0);
  monitorWorkstationGroup.add(chairBase);
  const chairPost = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 12), matChrome);
  chairPost.position.set(-0.65, 0.23, 0);
  monitorWorkstationGroup.add(chairPost);
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.38), matCushion);
  chairSeat.position.set(-0.65, 0.45, 0);
  monitorWorkstationGroup.add(chairSeat);

  mriGantryGroup.add(monitorWorkstationGroup);

  // -------------------------------------------------------------------------
  // 6. CONTROL / POWER & GRADIENT AMPLIFIER UNIT (BESIDE SCANNER AT LOCAL X = -1.9, Z = 0)
  // -------------------------------------------------------------------------
  const controlPowerGroup = new THREE.Group();
  controlPowerGroup.name = 'MriControlPowerUnit';
  controlPowerGroup.position.set(-1.9, 0, 0);

  // Heavy duty gradient power rack
  const powerCabinet = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 1.2), matMriHousingGraphite);
  powerCabinet.position.set(0, 0.725, 0);
  tagClickable(powerCabinet, 'mri-scanner', 'MRI Gradient Power & Chiller Control Unit');
  controlPowerGroup.add(powerCabinet);

  // Front access louvers and circuit breaker panel
  for (let l = -0.45; l <= 0.45; l += 0.15) {
    const louver = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.06), matCyanGlow);
    louver.position.set(0.326, 0.725 + l, 0);
    louver.rotation.y = Math.PI / 2;
    controlPowerGroup.add(louver);
  }

  // High-voltage & helium chiller gauges
  for (let g = -0.28; g <= 0.28; g += 0.28) {
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), matChrome);
    gauge.rotateZ(Math.PI / 2);
    gauge.position.set(0.328, 1.25, g);
    controlPowerGroup.add(gauge);
  }

  // Heavy power conduit connecting power cabinet into the gantry
  const pwrConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.2, 0.3, 0),
    new THREE.Vector3(0.9, 0.1, 0),
    new THREE.Vector3(1.6, 0.3, 0),
  ]);
  const pwrTube = new THREE.Mesh(
    new THREE.TubeGeometry(pwrConduitCurve, 16, 0.04, 10, false),
    matRailTrack
  );
  controlPowerGroup.add(pwrTube);

  mriGantryGroup.add(controlPowerGroup);

  // -------------------------------------------------------------------------
  // 7. CLEAN SCENE: DIMENSION MARKINGS & LABELS REMOVED
  // (Maintains exact 10.0m physical separation without visible dimension lines or floor labels)
  // -------------------------------------------------------------------------
  const dimensionLineGroup = new THREE.Group();
  dimensionLineGroup.name = 'DimensionLine_Hidden';
  dimensionLineGroup.visible = false;

  const dimBadge = new THREE.Mesh();
  dimBadge.visible = false;

  // -------------------------------------------------------------------------
  // 8. DISCREET LOCAL FLOOR CABLE DUCT (SHORT, NEAT, NO SCENE CROSSING)
  // Connects MRI Gantry base to adjacent MRI AI Processing Unit directly on the floor
  // -------------------------------------------------------------------------
  const opticalConduitsGroup = new THREE.Group();
  opticalConduitsGroup.name = 'MriLocalDiscreetConduit';
  // Positioned directly at the MRI station base (-10.0, 0, 0)
  opticalConduitsGroup.position.set(-10.0, 0, 0);
  opticalConduitsGroup.rotation.y = Math.PI / 2;

  // Short, neat floor-hugging trunking curve staying strictly inside the MRI station footprint
  const localConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.85, 0.03, 0.12),
    new THREE.Vector3(1.25, 0.03, 0.14),
    new THREE.Vector3(1.65, 0.03, 0.18),
  ]);

  // Low-profile matte graphite floor cable duct
  const localDuctGeom = new THREE.TubeGeometry(localConduitCurve, 16, 0.022, 8, false);
  const localDuctMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.5,
    metalness: 0.4,
  });
  const localDuct = new THREE.Mesh(localDuctGeom, localDuctMat);
  opticalConduitsGroup.add(localDuct);

  // Discreet connection terminal boots at each end
  const bootGeom = new THREE.BoxGeometry(0.08, 0.05, 0.08);
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.6 });
  const bootGantry = new THREE.Mesh(bootGeom, bootMat);
  bootGantry.position.set(0.85, 0.03, 0.12);
  const bootAi = new THREE.Mesh(bootGeom, bootMat);
  bootAi.position.set(1.65, 0.03, 0.18);
  opticalConduitsGroup.add(bootGantry, bootAi);

  // Subtle localized telemetry status line along the floor duct
  const localGlowGeom = new THREE.TubeGeometry(localConduitCurve, 16, 0.005, 6, false);
  const localGlowMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x00e5ff,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });
  const localGlowLine = new THREE.Mesh(localGlowGeom, localGlowMat);
  opticalConduitsGroup.add(localGlowLine);

  // Empty dataPulsesGroup for type compliance
  const dataPulsesGroup = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({ visible: false })
  );
  opticalConduitsGroup.add(dataPulsesGroup);

  // Animation helper
  const updateAnimation = (
    elapsedTime: number,
    isScanning: boolean,
    scanProgress: number,
    _camera?: THREE.Camera
  ) => {
    // 1. Bore ring gradient pulse and patient shuttle motor animation
    if (isScanning) {
      const pulseSpeed = 6.0;
      const intensity = 1.0 + Math.sin(elapsedTime * pulseSpeed) * 0.8;
      boreRingMat.emissiveIntensity = intensity;
      boreRingMat.color.setHex(intensity > 1.2 ? 0xf59e0b : 0x00e5ff);
      laserMat.opacity = 0.5 + Math.sin(elapsedTime * 4.0) * 0.35;

      // Smooth patient bed shuttle translation into the bore aperture during acquisition
      const normalizedP = Math.min(Math.max(scanProgress / 100, 0), 1);
      const bedEntryOffset = Math.sin(normalizedP * Math.PI) * 0.65;
      bedFrame.position.z = 1.55 - bedEntryOffset;
      cushionMesh.position.z = 1.55 - bedEntryOffset;
      headCoilGroup.position.z = 0.72 - bedEntryOffset;
    } else {
      boreRingMat.emissiveIntensity = 0.6 + Math.sin(elapsedTime * 1.5) * 0.2;
      boreRingMat.color.setHex(0x00e5ff);
      laserMat.opacity = 0.5;
      bedFrame.position.z = 1.55;
      cushionMesh.position.z = 1.55;
      headCoilGroup.position.z = 0.72;
    }
  };

  return {
    mriGantryGroup,
    mriAiModuleGroup,
    opticalConduitsGroup,
    dimensionLineGroup,
    dataPulsesGroup,
    boreRingMesh,
    laserAlignmentMesh,
    headCoilGroup,
    mriPatientTableGroup,
    dimBadge,
    updateAnimation,
  };
}

/**
 * Builds the dynamic Target Marker and Anatomical Reference Lines on the Brain Hologram:
 * - Highlighted tumor region with 3D stereotactic crosshair reticle
 * - Target coordinate bounding box
 * - Mid-sagittal cranial reference plane
 * - Anterior Commissure - Posterior Commissure (AC-PC) line
 * - Instrument trajectory vectors with 5mm safety boundary rings
 */
export function buildHologramTargetMarkerAndReferenceLines(): TargetMarkerAndRefLinesResult {
  const targetMarkerGroup = new THREE.Group();
  targetMarkerGroup.name = 'HoloLayer_TargetMarker';

  const referenceLinesGroup = new THREE.Group();
  referenceLinesGroup.name = 'HoloLayer_ReferenceLines';

  // Lesion centroid coordinate inside holographic brain
  // (matches parietal tumor in patientAndBrainHologram.ts)
  const tumorCentroid = new THREE.Vector3(0.06, 0.04, -0.04);

  // -------------------------------------------------------------------------
  // A. TARGET RETICLE & STEREOTACTIC 3D CROSSHAIR
  // -------------------------------------------------------------------------
  const targetReticle = new THREE.Group();
  targetReticle.position.copy(tumorCentroid);

  // Concentric target ring 1 (Cyan)
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.003, 8, 32),
    new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    })
  );
  ring1.rotation.x = Math.PI / 2;
  targetReticle.add(ring1);

  // Concentric target ring 2 (Emerald)
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.002, 8, 32),
    new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
    })
  );
  ring2.rotation.y = Math.PI / 2;
  targetReticle.add(ring2);

  // 3D coordinate target bounding cube with glowing edges
  const boxGeom = new THREE.BoxGeometry(0.13, 0.13, 0.13);
  const boxEdges = new THREE.EdgesGeometry(boxGeom);
  const targetBox = new THREE.LineSegments(
    boxEdges,
    new THREE.LineBasicMaterial({
      color: 0xff2a6d, // Coral/Pink tumor highlight
      linewidth: 2,
    })
  );
  targetReticle.add(targetBox);

  // 3-axis stereotactic laser tick lines
  const tickGeom = new THREE.BufferGeometry();
  const ticks = new Float32Array([
    -0.12, 0, 0, 0.12, 0, 0,
    0, -0.12, 0, 0, 0.12, 0,
    0, 0, -0.12, 0, 0, 0.12,
  ]);
  tickGeom.setAttribute('position', new THREE.BufferAttribute(ticks, 3));
  const tickLines = new THREE.LineSegments(
    tickGeom,
    new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      blending: THREE.AdditiveBlending,
    })
  );
  targetReticle.add(tickLines);

  targetMarkerGroup.add(targetReticle);

  // -------------------------------------------------------------------------
  // B. ANATOMICAL REFERENCE LINES
  // -------------------------------------------------------------------------
  // 1. Mid-Sagittal Cranial Alignment Plane (Y-Z plane at X = 0)
  const planeGeom = new THREE.PlaneGeometry(0.38, 0.36);
  planeGeom.rotateY(Math.PI / 2);
  const planeMat = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    wireframe: true,
    transparent: true,
    opacity: 0.25,
    side: THREE.DoubleSide,
  });
  const midSagittalPlane = new THREE.Mesh(planeGeom, planeMat);
  midSagittalPlane.position.set(0, 0, 0);
  referenceLinesGroup.add(midSagittalPlane);

  // 2. AC-PC (Anterior-Posterior Commissure) Stereotactic Baseline Vector
  const acpcCurve = new THREE.LineCurve3(
    new THREE.Vector3(0, -0.04, -0.14),
    new THREE.Vector3(0, -0.04, 0.14)
  );
  const acpcGeom = new THREE.TubeGeometry(acpcCurve, 12, 0.003, 8, false);
  const acpcMat = new THREE.MeshBasicMaterial({
    color: 0x10b981, // Green standard baseline
    transparent: true,
    opacity: 0.8,
  });
  const acpcTube = new THREE.Mesh(acpcGeom, acpcMat);
  referenceLinesGroup.add(acpcTube);

  // 3. Robotic Instrument Trajectory Guide Lines to Target Centroid
  const entryTrajectories = [
    [0.10, 0.24, -0.02],
    [-0.04, 0.22, 0.05],
  ];

  entryTrajectories.forEach(([ex, ey, ez]) => {
    const entryPt = new THREE.Vector3(ex, ey, ez);
    const trajCurve = new THREE.LineCurve3(entryPt, tumorCentroid);
    const trajGeom = new THREE.TubeGeometry(trajCurve, 16, 0.0025, 8, false);
    const trajMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const trajTube = new THREE.Mesh(trajGeom, trajMat);
    referenceLinesGroup.add(trajTube);

    // 5mm critical risk boundary rings around entry
    const ring5mm = new THREE.Mesh(
      new THREE.TorusGeometry(0.025, 0.0015, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.7 })
    );
    ring5mm.position.copy(entryPt);
    ring5mm.rotation.x = Math.PI / 2;
    referenceLinesGroup.add(ring5mm);
  });

  const updateTargetMarker = (elapsedTime: number, visible: boolean) => {
    targetMarkerGroup.visible = visible;
    referenceLinesGroup.visible = visible;
    if (visible && targetReticle) {
      const s = 1.0 + Math.sin(elapsedTime * 4.0) * 0.08;
      targetReticle.scale.set(s, s, s);
      ring1.rotation.z = elapsedTime * 0.8;
      ring2.rotation.x = -elapsedTime * 0.6;
    }
  };

  return {
    targetMarkerGroup,
    referenceLinesGroup,
    targetReticle,
    updateTargetMarker,
  };
}
