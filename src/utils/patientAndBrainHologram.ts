import * as THREE from 'three';
import { ComponentId } from '../types';

export interface BrainTumorHologramResult {
  holographicGuidanceGroup: THREE.Group;
  hologramLayers: {
    anatomy: THREE.Group;
    targetRegion: THREE.Group;
    criticalStructures: THREE.Group;
    riskZone: THREE.Group;
    suggestedPathway: THREE.Group;
  };
  hologramScanPlane: THREE.Mesh;
  projectedPointLight: THREE.PointLight;
  projectedSpotLight: THREE.SpotLight;
}

/**
 * Builds a realistic 3D adult human patient lying naturally supine on the operating table,
 * modeled precisely after clinical neurosurgical positioning and the reference image:
 * - Head resting naturally on a segmented light-blue medical gel headrest
 * - Blue bouffant surgical cap, realistic face profile, closed relaxed eyelids
 * - Exposed neck, shoulders, clavicles, muscular upper chest (pectoral muscles), and arms
 * - ECG monitoring electrode patches on the upper chest with white wires
 * - Medical IV catheter bandage and transparent tubing on the forearm
 * - Sterile medical-blue surgical drape covering ONLY the lower abdomen and legs
 * - Bare feet / legs naturally resting at the foot of the table
 */
export function buildRealisticPatient(
  tagClickable: (mesh: THREE.Mesh, id: ComponentId, name: string) => void
): THREE.Group {
  const patientGroup = new THREE.Group();
  patientGroup.name = 'RealisticPatientAssembly';

  // =========================================================================
  // MATERIALS SPECIFICATION
  // =========================================================================
  // Realistic adult human skin tone with natural subsurface softness
  const matSkin = new THREE.MeshStandardMaterial({
    color: 0xdfb695,
    roughness: 0.58,
    metalness: 0.02,
  });

  const matLips = new THREE.MeshStandardMaterial({
    color: 0xc47b74,
    roughness: 0.52,
    metalness: 0.0,
  });

  // Light-blue medical gel headrest / positioner cushions (matching reference photo!)
  const matGelCushion = new THREE.MeshStandardMaterial({
    color: 0x5bb4f8,
    roughness: 0.38,
    metalness: 0.08,
  });

  const matGelCushionDark = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.42,
    metalness: 0.08,
  });

  // Sterile medical blue surgical drape (covering lower abdomen and legs)
  const matSurgicalDrape = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.82,
    metalness: 0.02,
  });

  const matDrapeShadow = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Blue surgical bouffant cap on the patient's head
  const matSurgicalCap = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.78,
    metalness: 0.05,
    transparent: true,
    opacity: 0.94,
  });

  // Transparent cannula / IV tubing
  const matClearTube = new THREE.MeshStandardMaterial({
    color: 0xf0f9ff,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.7,
  });

  // ECG Electrode patch material
  const matEcgPatch = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.4,
    metalness: 0.1,
  });

  const matEcgSnap = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.2,
    metalness: 0.85,
  });

  const matEcgWire = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.5,
  });

  // =========================================================================
  // 1. SEGMENTED MEDICAL GEL HEADREST (POSITIONED AT HEAD OF TABLE Z = -0.90)
  // (Directly modeled from image.png reference with segmented blue blocks & head cradle)
  // =========================================================================
  const headrestGroup = new THREE.Group();
  headrestGroup.name = 'NeurosurgicalGelHeadrest';
  headrestGroup.position.set(0, 1.25, -0.90);

  // Sub-base tray
  const trayMesh = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.46), matGelCushionDark);
  trayMesh.position.set(0, 0.02, 0);
  headrestGroup.add(trayMesh);

  // Center gel cushion with contoured depression for occiput
  const centerCushion = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.38), matGelCushion);
  centerCushion.position.set(0, 0.07, 0);
  tagClickable(centerCushion, 'patient-table', 'Neurosurgical Gel Head Cradle');
  headrestGroup.add(centerCushion);

  // Recessed cradle ring where the occipital cranium settles
  const cradleRing = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.04, 24), matGelCushionDark);
  cradleRing.position.set(0, 0.10, 0);
  headrestGroup.add(cradleRing);

  // Left lateral support block
  const blockL = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.10, 0.38), matGelCushion);
  blockL.position.set(-0.25, 0.08, 0);
  headrestGroup.add(blockL);

  // Right lateral support block
  const blockR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.10, 0.38), matGelCushion);
  blockR.position.set(0.25, 0.08, 0);
  headrestGroup.add(blockR);

  patientGroup.add(headrestGroup);

  // =========================================================================
  // 2. PATIENT HEAD, ANATOMICAL FACE & BLUE SURGICAL CAP
  // Resting naturally on the gel head cradle (Z = -0.88, Y = 1.36)
  // =========================================================================
  const headGroup = new THREE.Group();
  headGroup.name = 'PatientHead';
  headGroup.position.set(0, 1.36, -0.88);

  // Cranium / Skull (occiput resting naturally in the cradle)
  const skullGeom = new THREE.SphereGeometry(0.12, 24, 24);
  skullGeom.scale(0.92, 1.12, 1.08);
  const skull = new THREE.Mesh(skullGeom, matSkin);
  skull.position.set(0, 0.035, 0);
  tagClickable(skull, 'patient-table', 'Patient Cranial Target Site');
  headGroup.add(skull);

  // Blue Bouffant Surgical Cap covering cranium (matching image.png)
  const capGeom = new THREE.SphereGeometry(0.128, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.68);
  capGeom.scale(0.96, 1.15, 1.10);
  const capMesh = new THREE.Mesh(capGeom, matSurgicalCap);
  capMesh.position.set(0, 0.042, -0.015);
  capMesh.rotation.x = -Math.PI / 14;
  tagClickable(capMesh, 'patient-table', 'Patient Sterile Surgical Cap');
  headGroup.add(capMesh);

  // Elastic pleated rim band around cap
  const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.012, 12, 32), matSurgicalCap);
  capBand.position.set(0, 0.046, 0.008);
  capBand.rotation.x = Math.PI / 2 - 0.22;
  headGroup.add(capBand);

  // Defined forehead & brow ridge
  const forehead = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.05), matSkin);
  forehead.position.set(0, 0.125, -0.05);
  headGroup.add(forehead);

  // Realistic Nose Profile (bridge, dorsal ridge and nostrils)
  const noseBridge = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.046, 12), matSkin);
  noseBridge.position.set(0, 0.138, -0.015);
  noseBridge.rotation.x = Math.PI / 7;
  headGroup.add(noseBridge);

  const nostrilL = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), matSkin);
  nostrilL.position.set(-0.012, 0.122, 0.005);
  const nostrilR = new THREE.Mesh(new THREE.SphereGeometry(0.007, 8, 8), matSkin);
  nostrilR.position.set(0.012, 0.122, 0.005);
  headGroup.add(nostrilL, nostrilR);

  // Closed relaxed eyelids (clinical anesthesia state)
  const eyelidGeom = new THREE.CylinderGeometry(0.014, 0.014, 0.026, 12);
  eyelidGeom.rotateZ(Math.PI / 2);
  const eyelidL = new THREE.Mesh(eyelidGeom, matSkin);
  eyelidL.position.set(-0.038, 0.12, -0.04);
  const eyelidR = new THREE.Mesh(eyelidGeom, matSkin);
  eyelidR.position.set(0.038, 0.12, -0.04);
  headGroup.add(eyelidL, eyelidR);

  // Subtle orbital contour below eyes
  const orbitL = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.02), matSkin);
  orbitL.position.set(-0.038, 0.108, -0.03);
  const orbitR = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.02), matSkin);
  orbitR.position.set(0.038, 0.108, -0.03);
  headGroup.add(orbitL, orbitR);

  // Cheeks / Zygomatic arches
  const cheekL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), matSkin);
  cheekL.position.set(-0.065, 0.08, -0.01);
  cheekL.scale.set(0.7, 1.0, 1.2);
  const cheekR = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), matSkin);
  cheekR.position.set(0.065, 0.08, -0.01);
  cheekR.scale.set(0.7, 1.0, 1.2);
  headGroup.add(cheekL, cheekR);

  // Realistic Lips (upper and lower lip with philtrum)
  const lips = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.014, 0.018), matLips);
  lips.position.set(0, 0.102, 0.032);
  headGroup.add(lips);

  // Chin with mental crease
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 16), matSkin);
  chin.position.set(0, 0.082, 0.065);
  chin.scale.set(1.15, 0.85, 1.0);
  headGroup.add(chin);

  // Defined mandibular jawline
  const jawL = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.035, 0.08), matSkin);
  jawL.position.set(-0.065, 0.06, 0.04);
  jawL.rotation.x = -Math.PI / 10;
  jawL.rotation.y = -Math.PI / 12;
  const jawR = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.035, 0.08), matSkin);
  jawR.position.set(0.065, 0.06, 0.04);
  jawR.rotation.x = -Math.PI / 10;
  jawR.rotation.y = Math.PI / 12;
  headGroup.add(jawL, jawR);

  // Anatomical ears exposed below the surgical cap
  const earL = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), matSkin);
  earL.position.set(-0.114, 0.035, 0.02);
  earL.scale.set(0.28, 1.2, 0.8);
  const earR = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), matSkin);
  earR.position.set(0.114, 0.035, 0.02);
  earR.scale.set(0.28, 1.2, 0.8);
  headGroup.add(earL, earR);

  // Anesthesia / nasal oxygen cannula tubing across upper lip & cheeks
  const cannulaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.12, 0.02, 0.03),
    new THREE.Vector3(-0.06, 0.085, 0.0),
    new THREE.Vector3(0, 0.115, 0.01),
    new THREE.Vector3(0.06, 0.085, 0.0),
    new THREE.Vector3(0.12, 0.02, 0.03),
  ]);
  const cannulaTube = new THREE.Mesh(
    new THREE.TubeGeometry(cannulaCurve, 20, 0.0035, 8, false),
    matClearTube
  );
  headGroup.add(cannulaTube);

  patientGroup.add(headGroup);

  // =========================================================================
  // 3. EXPOSED NECK, SHOULDERS, CLAVICLES, MUSCULAR UPPER TORSO & ARMS
  // (Explicitly visible with realistic skin texture — NOT covered by sheets!)
  // =========================================================================
  const upperBodyGroup = new THREE.Group();
  upperBodyGroup.name = 'PatientExposedUpperBody';

  // Neck with sternocleidomastoid definition connecting head to clavicles
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.17, 20), matSkin);
  neck.position.set(0, 1.34, -0.73);
  neck.rotation.x = Math.PI / 2;
  upperBodyGroup.add(neck);

  // Thyroid cartilage notch (Adam's apple)
  const adamsApple = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.022, 12), matSkin);
  adamsApple.position.set(0, 1.395, -0.73);
  adamsApple.rotation.x = -Math.PI / 4;
  upperBodyGroup.add(adamsApple);

  // Clavicles (collarbones) running laterally to shoulders
  const clavicleL = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.18, 12), matSkin);
  clavicleL.position.set(-0.10, 1.37, -0.63);
  clavicleL.rotation.z = Math.PI / 2 - 0.15;
  clavicleL.rotation.y = 0.1;
  const clavicleR = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.18, 12), matSkin);
  clavicleR.position.set(0.10, 1.37, -0.63);
  clavicleR.rotation.z = -Math.PI / 2 + 0.15;
  clavicleR.rotation.y = -0.1;
  upperBodyGroup.add(clavicleL, clavicleR);

  // Realistic Muscular Upper Torso / Pectoral Girdle
  // Left Pectoralis Major muscle
  const pecL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.22), matSkin);
  pecL.position.set(-0.105, 1.355, -0.50);
  pecL.rotation.z = 0.08;
  // Right Pectoralis Major muscle
  const pecR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.22), matSkin);
  pecR.position.set(0.105, 1.355, -0.50);
  pecR.rotation.z = -0.08;
  tagClickable(pecL, 'patient-table', 'Patient Muscular Upper Chest (Exposed)');
  upperBodyGroup.add(pecL, pecR);

  // Mid-sternal cleavage depression
  const sternumBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.36), matSkin);
  sternumBase.position.set(0, 1.31, -0.50);
  upperBodyGroup.add(sternumBase);

  // Lower chest and ribcage (extending towards the drape at mid-abdomen)
  const ribcage = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.13, 0.35), matSkin);
  ribcage.position.set(0, 1.30, -0.20);
  upperBodyGroup.add(ribcage);

  // Mid-abdominal skin transitioning into the surgical drape
  const abdomenSkin = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.20), matSkin);
  abdomenSkin.position.set(0, 1.285, 0.02);
  upperBodyGroup.add(abdomenSkin);

  // Deltoids (Shoulders)
  const shoulderL = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), matSkin);
  shoulderL.position.set(-0.25, 1.32, -0.58);
  shoulderL.scale.set(0.9, 0.9, 1.2);
  const shoulderR = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 16), matSkin);
  shoulderR.position.set(0.25, 1.32, -0.58);
  shoulderR.scale.set(0.9, 0.9, 1.2);
  tagClickable(shoulderL, 'patient-table', 'Patient Shoulder & Upper Arm (Exposed)');
  upperBodyGroup.add(shoulderL, shoulderR);

  // Upper Arms (biceps / triceps) extending along the table sides
  const armGeom = new THREE.CylinderGeometry(0.052, 0.046, 0.34, 16);
  const upperArmL = new THREE.Mesh(armGeom, matSkin);
  upperArmL.position.set(-0.28, 1.29, -0.38);
  upperArmL.rotation.x = Math.PI / 2;
  const upperArmR = new THREE.Mesh(armGeom, matSkin);
  upperArmR.position.set(0.28, 1.29, -0.38);
  upperArmR.rotation.x = Math.PI / 2;
  upperBodyGroup.add(upperArmL, upperArmR);

  // Forearms extending naturally forward alongside hips
  const forearmGeom = new THREE.CylinderGeometry(0.044, 0.038, 0.36, 16);
  const forearmL = new THREE.Mesh(forearmGeom, matSkin);
  forearmL.position.set(-0.29, 1.27, -0.02);
  forearmL.rotation.x = Math.PI / 2;
  const forearmR = new THREE.Mesh(forearmGeom, matSkin);
  forearmR.position.set(0.29, 1.27, -0.02);
  forearmR.rotation.x = Math.PI / 2;
  upperBodyGroup.add(forearmL, forearmR);

  // Relaxed Hands resting on table mattress beside thighs
  const handGeom = new THREE.BoxGeometry(0.07, 0.035, 0.14);
  const handL = new THREE.Mesh(handGeom, matSkin);
  handL.position.set(-0.29, 1.26, 0.22);
  const handR = new THREE.Mesh(handGeom, matSkin);
  handR.position.set(0.29, 1.26, 0.22);
  upperBodyGroup.add(handL, handR);

  // =========================================================================
  // ECG MONITORING ELECTRODES & LEAD WIRES (MATCHING image.png REFERENCE!)
  // =========================================================================
  const ecgGroup = new THREE.Group();
  ecgGroup.name = 'PatientEcgMonitoring';

  const addEcgLead = (x: number, y: number, z: number, wireEndX: number) => {
    // White circular adhesive pad
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.003, 16), matEcgPatch);
    pad.position.set(x, y, z);
    ecgGroup.add(pad);

    // Metallic center snap terminal
    const snap = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.006, 12), matEcgSnap);
    snap.position.set(x, y + 0.003, z);
    ecgGroup.add(snap);

    // Thin white monitoring lead wire trailing across chest to table edge
    const wireCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, y + 0.004, z),
      new THREE.Vector3((x + wireEndX) * 0.5, y + 0.002, z + 0.08),
      new THREE.Vector3(wireEndX, 1.26, z + 0.16),
    ]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 16, 0.002, 6, false), matEcgWire);
    ecgGroup.add(wire);
  };

  // Lead 1: Left upper chest (subclavicular)
  addEcgLead(-0.08, 1.405, -0.52, -0.34);
  // Lead 2: Right chest
  addEcgLead(0.08, 1.405, -0.48, 0.34);
  upperBodyGroup.add(ecgGroup);

  // =========================================================================
  // IV CATHETER BANDAGE & INFUSION TUBING ON FOREARM (MATCHING image.png!)
  // =========================================================================
  const ivBandage = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.005, 0.07), matClearTube);
  ivBandage.position.set(-0.29, 1.295, -0.06);
  upperBodyGroup.add(ivBandage);

  const ivTubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.29, 1.298, -0.06),
    new THREE.Vector3(-0.35, 1.28, 0.05),
    new THREE.Vector3(-0.42, 1.22, 0.20),
    new THREE.Vector3(-0.48, 0.95, 0.30),
  ]);
  const ivTube = new THREE.Mesh(new THREE.TubeGeometry(ivTubeCurve, 20, 0.003, 8, false), matClearTube);
  upperBodyGroup.add(ivTube);

  patientGroup.add(upperBodyGroup);

  // =========================================================================
  // 4. STERILE BLUE SURGICAL DRAPE COVERING ONLY LOWER ABDOMEN & LEGS
  // (Strict requirement: upper chest/shoulders remain partially exposed!)
  // =========================================================================
  const drapeGroup = new THREE.Group();
  drapeGroup.name = 'PatientSurgicalDrape';

  // Folded cuff of sterile drape positioned across mid-lower abdomen (Z ≈ 0.10)
  const drapeCuff = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.035, 0.08), matDrapeShadow);
  drapeCuff.position.set(0, 1.345, 0.10);
  drapeGroup.add(drapeCuff);

  // Main sterile drape covering lower abdomen, pelvis and thighs
  const pelvisDrape = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.65), matSurgicalDrape);
  pelvisDrape.position.set(0, 1.32, 0.44);
  tagClickable(pelvisDrape, 'patient-table', 'Sterile Lower Body Surgical Drape');
  drapeGroup.add(pelvisDrape);

  // Lower leg and foot drape covering knees, shins and ankles
  const legDrape = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.60), matSurgicalDrape);
  legDrape.position.set(0, 1.29, 0.98);
  drapeGroup.add(legDrape);

  // Realistic side overhang drape flaps hanging down past the table rails
  const drapeFlapL = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 1.20), matDrapeShadow);
  drapeFlapL.position.set(-0.37, 1.21, 0.70);
  const drapeFlapR = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 1.20), matDrapeShadow);
  drapeFlapR.position.set(0.37, 1.21, 0.70);
  drapeGroup.add(drapeFlapL, drapeFlapR);

  // Transverse sterile surgical fold creases across drape
  [0.32, 0.62, 0.90].forEach((zPos) => {
    const foldLine = new THREE.Mesh(new THREE.BoxGeometry(0.70, 0.015, 0.035), matDrapeShadow);
    foldLine.position.set(0, 1.385 - (zPos * 0.05), zPos);
    drapeGroup.add(foldLine);
  });

  patientGroup.add(drapeGroup);

  // =========================================================================
  // 5. BARE FEET PEEKING NATURALLY AT FOOT OF TABLE
  // =========================================================================
  const feetGroup = new THREE.Group();
  feetGroup.name = 'PatientFeet';
  feetGroup.position.set(0, 1.28, 1.22);

  const buildFoot = (side: 'left' | 'right') => {
    const foot = new THREE.Group();
    const xMult = side === 'left' ? -1 : 1;

    // Heel
    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.045, 0.07), matSkin);
    heel.position.set(xMult * 0.10, 0.02, -0.04);
    foot.add(heel);

    // Instep
    const instep = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.07, 0.10), matSkin);
    instep.position.set(xMult * 0.10, 0.05, 0.02);
    instep.rotation.x = -Math.PI / 8;
    foot.add(instep);

    // Toes
    const toeSizes = [0.015, 0.013, 0.012, 0.011, 0.010];
    const toeSpacing = [-0.026, -0.013, 0.0, 0.013, 0.026];
    toeSpacing.forEach((offset, idx) => {
      const toe = new THREE.Mesh(
        new THREE.CapsuleGeometry(toeSizes[idx], 0.016, 8, 8),
        matSkin
      );
      const toeX = xMult * (0.10 + (side === 'left' ? -offset : offset));
      toe.position.set(toeX, 0.085 + (idx === 0 ? 0.01 : 0), 0.08);
      toe.rotation.x = Math.PI / 3;
      foot.add(toe);
    });

    tagClickable(heel, 'patient-table', `Patient Foot (${side === 'left' ? 'Left' : 'Right'})`);
    return foot;
  };

  feetGroup.add(buildFoot('left'), buildFoot('right'));
  patientGroup.add(feetGroup);

  return patientGroup;
}

/**
 * Builds the volumetric 3D Brain Tumor Hologram positioned directly above the patient's head.
 * Features:
 * - Volumetric blue/white holographic brain with neural fiber tracts and particle field
 * - Tangled glowing hot-pink / coral tumor mass inside the cerebral cortex
 * - Cerebral arterial network and critical functional boundary margin
 * - Projected cyan spot & point lights that visibly illuminate the patient's head
 */
export function buildBrainTumorHologram(): BrainTumorHologramResult {
  // Center coordinates positioned directly above the patient's head on the operating table
  // Head is at Z = -0.88, Y = 1.40; hologram hovers cleanly at Y = 1.82, Z = -0.88
  const holographicGuidanceGroup = new THREE.Group();
  holographicGuidanceGroup.name = 'VolumetricBrainTumorHologram';
  holographicGuidanceGroup.position.set(0, 1.82, -0.88);

  const hologramLayers = {
    anatomy: new THREE.Group(),
    targetRegion: new THREE.Group(),
    criticalStructures: new THREE.Group(),
    riskZone: new THREE.Group(),
    suggestedPathway: new THREE.Group(),
  };

  // =========================================================================
  // LAYER 1: ANATOMY — 3D HOLOGRAPHIC BRAIN CORTEX & NEURAL FIBERS
  // =========================================================================
  const anatomyGroup = hologramLayers.anatomy;
  anatomyGroup.name = 'HoloLayer_Anatomy';

  // Left Cerebral Hemisphere shell
  const hemisphereGeomL = new THREE.SphereGeometry(0.24, 24, 24);
  hemisphereGeomL.scale(0.85, 0.95, 1.15);
  const brainMatL = new THREE.MeshStandardMaterial({
    color: 0x00e5ff,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    wireframe: true,
    transparent: true,
    opacity: 0.40,
    blending: THREE.AdditiveBlending,
  });
  const brainMeshL = new THREE.Mesh(hemisphereGeomL, brainMatL);
  brainMeshL.position.set(-0.11, 0, 0);
  anatomyGroup.add(brainMeshL);

  // Right Cerebral Hemisphere shell
  const hemisphereGeomR = hemisphereGeomL.clone();
  const brainMatR = brainMatL.clone();
  const brainMeshR = new THREE.Mesh(hemisphereGeomR, brainMatR);
  brainMeshR.position.set(0.11, 0, 0);
  anatomyGroup.add(brainMeshR);

  // Translucent inner volumetric brain core
  const innerBrainMat = new THREE.MeshStandardMaterial({
    color: 0x0369a1,
    transparent: true,
    opacity: 0.20,
    roughness: 0.1,
    side: THREE.DoubleSide,
  });
  const innerBrainMeshL = new THREE.Mesh(hemisphereGeomL, innerBrainMat);
  innerBrainMeshL.position.set(-0.11, 0, 0);
  const innerBrainMeshR = new THREE.Mesh(hemisphereGeomR, innerBrainMat);
  innerBrainMeshR.position.set(0.11, 0, 0);
  anatomyGroup.add(innerBrainMeshL, innerBrainMeshR);

  // Cerebellum (posterior-inferior brain volume)
  const cerebellumGeom = new THREE.SphereGeometry(0.12, 16, 16);
  cerebellumGeom.scale(1.4, 0.7, 0.9);
  const cerebellumMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.32,
  });
  const cerebellum = new THREE.Mesh(cerebellumGeom, cerebellumMat);
  cerebellum.position.set(0, -0.16, 0.15);
  anatomyGroup.add(cerebellum);

  // Brainstem projecting downward toward cervical cord
  const stemGeom = new THREE.CylinderGeometry(0.04, 0.05, 0.16, 16);
  const stemMat = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    wireframe: true,
    transparent: true,
    opacity: 0.3,
  });
  const brainstem = new THREE.Mesh(stemGeom, stemMat);
  brainstem.position.set(0, -0.20, 0.06);
  brainstem.rotation.x = -Math.PI / 12;
  anatomyGroup.add(brainstem);

  // Luminous neural fiber tracts (sulcal and white matter tracts)
  const fiberMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.7,
    blending: THREE.AdditiveBlending,
  });

  const fiberCurves = [
    // Longitudinal fasciculus
    [[-0.10, 0.08, -0.18], [-0.14, 0.12, 0.0], [-0.10, 0.06, 0.16]],
    [[0.10, 0.08, -0.18], [0.14, 0.12, 0.0], [0.10, 0.06, 0.16]],
    // Corticospinal radiation
    [[-0.06, 0.16, 0.02], [-0.04, 0.02, 0.04], [-0.02, -0.16, 0.06]],
    [[0.06, 0.16, 0.02], [0.04, 0.02, 0.04], [0.02, -0.16, 0.06]],
    // Corpus callosum commissural arch
    [[-0.12, 0.04, 0.0], [0.0, 0.08, 0.0], [0.12, 0.04, 0.0]],
  ];

  fiberCurves.forEach((pts) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.008, 8, false), fiberMat);
    anatomyGroup.add(tube);
  });

  // Sparkling neural particle constellation
  const particleCount = 120;
  const particleGeom = new THREE.BufferGeometry();
  const particlePos = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    const u = Math.random() * Math.PI * 2;
    const v = Math.random() * Math.PI;
    const rad = 0.18 + Math.random() * 0.08;
    particlePos[i * 3] = (Math.random() > 0.5 ? 1 : -1) * 0.10 + rad * Math.sin(v) * Math.cos(u) * 0.85;
    particlePos[i * 3 + 1] = rad * Math.cos(v) * 0.95;
    particlePos[i * 3 + 2] = rad * Math.sin(v) * Math.sin(u) * 1.1;
  }
  particleGeom.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
  const particleMat = new THREE.PointsMaterial({
    color: 0xbae6fd,
    size: 0.016,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeom, particleMat);
  anatomyGroup.add(particles);

  holographicGuidanceGroup.add(anatomyGroup);

  // =========================================================================
  // LAYER 2: TARGET REGION — GLOWING PINK/CORAL BRAIN TUMOR (GLIOMA)
  // (Matches the exact tangled pink-red brain tumor lesion in the reference image!)
  // =========================================================================
  const targetGroup = hologramLayers.targetRegion;
  targetGroup.name = 'HoloLayer_TargetRegion';

  // Tumor located deep in parietal subcortical lobe
  const tumorCenter = new THREE.Vector3(0.06, 0.04, -0.04);

  // Intensely glowing core sphere
  const tumorCoreGeom = new THREE.SphereGeometry(0.055, 20, 20);
  const tumorCoreMat = new THREE.MeshStandardMaterial({
    color: 0xff2a6d,
    emissive: 0xff0055,
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  const tumorCore = new THREE.Mesh(tumorCoreGeom, tumorCoreMat);
  tumorCore.position.copy(tumorCenter);
  targetGroup.add(tumorCore);

  // Tangled filament loops (re-creating the distinctive yarn-ball tumor appearance!)
  const filamentMat1 = new THREE.MeshStandardMaterial({
    color: 0xff4d6d,
    emissive: 0xff1493,
    emissiveIntensity: 1.1,
    roughness: 0.3,
  });
  const filamentMat2 = new THREE.MeshStandardMaterial({
    color: 0xff758f,
    emissive: 0xff6b8b,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });

  for (let f = 0; f < 8; f++) {
    const ringR = 0.045 + (f % 3) * 0.012;
    const torusGeom = new THREE.TorusGeometry(ringR, 0.005, 8, 20);
    const ringMesh = new THREE.Mesh(torusGeom, f % 2 === 0 ? filamentMat1 : filamentMat2);
    ringMesh.position.copy(tumorCenter);
    ringMesh.rotation.set((f * 0.7) % Math.PI, (f * 1.1) % Math.PI, (f * 0.5) % Math.PI);
    targetGroup.add(ringMesh);
  }

  // Emerald bounding coordinate margin box
  const targetBox = new THREE.Box3Helper(
    new THREE.Box3(
      new THREE.Vector3(tumorCenter.x - 0.08, tumorCenter.y - 0.08, tumorCenter.z - 0.08),
      new THREE.Vector3(tumorCenter.x + 0.08, tumorCenter.y + 0.08, tumorCenter.z + 0.08)
    ),
    new THREE.Color(0x10b981)
  );
  targetGroup.add(targetBox);

  holographicGuidanceGroup.add(targetGroup);

  // =========================================================================
  // LAYER 3: CRITICAL STRUCTURES — CEREBRAL ARTERIAL VASCULAR NETWORK
  // =========================================================================
  const criticalGroup = hologramLayers.criticalStructures;
  criticalGroup.name = 'HoloLayer_CriticalStructures';

  const criticalMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.75,
    roughness: 0.3,
  });

  // Middle Cerebral Artery (MCA) & Sylvian branching tree
  const mcaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.08, 0.02),
    new THREE.Vector3(0.04, -0.02, 0.0),
    new THREE.Vector3(0.12, 0.03, -0.02),
    new THREE.Vector3(0.18, 0.08, -0.06),
  ]);
  const mcaMesh = new THREE.Mesh(new THREE.TubeGeometry(mcaCurve, 20, 0.014, 10, false), criticalMat);
  criticalGroup.add(mcaMesh);

  // Secondary cortical branches running adjacent to the tumor
  const branchCurve1 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, -0.02, 0.0),
    new THREE.Vector3(0.06, 0.06, 0.04),
    new THREE.Vector3(0.08, 0.12, 0.02),
  ]);
  const branchMesh1 = new THREE.Mesh(new THREE.TubeGeometry(branchCurve1, 16, 0.010, 8, false), criticalMat);

  const branchCurve2 = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, 0.03, -0.02),
    new THREE.Vector3(0.14, -0.02, -0.06),
    new THREE.Vector3(0.18, -0.04, -0.10),
  ]);
  const branchMesh2 = new THREE.Mesh(new THREE.TubeGeometry(branchCurve2, 16, 0.009, 8, false), criticalMat);
  criticalGroup.add(branchMesh1, branchMesh2);

  holographicGuidanceGroup.add(criticalGroup);

  // =========================================================================
  // LAYER 4: RISK ZONE — 5mm TRANSLUCENT AMBER SAFETY BUFFER
  // =========================================================================
  const riskGroup = hologramLayers.riskZone;
  riskGroup.name = 'HoloLayer_RiskZone';

  const riskMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.4,
    transparent: true,
    opacity: 0.28,
    roughness: 0.4,
    side: THREE.DoubleSide,
  });

  const riskShell = new THREE.Mesh(new THREE.SphereGeometry(0.10, 20, 20), riskMat);
  riskShell.position.copy(tumorCenter);
  riskShell.scale.set(1.2, 1.1, 1.3);
  riskGroup.add(riskShell);

  holographicGuidanceGroup.add(riskGroup);

  // =========================================================================
  // LAYER 5: SUGGESTED PATHWAY — STEREOTACTIC CRANIAL TRAJECTORY
  // =========================================================================
  const pathwayGroup = hologramLayers.suggestedPathway;
  pathwayGroup.name = 'HoloLayer_SuggestedPathway';

  // Planned neurosurgical trajectory entry from top skull into tumor core
  const pathCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, 0.28, -0.08), // Cranial entry port
    new THREE.Vector3(0.10, 0.20, -0.06),
    new THREE.Vector3(0.08, 0.12, -0.05),
    tumorCenter.clone(),                  // Tumor target center
  ]);

  const pathGeom = new THREE.TubeGeometry(pathCurve, 24, 0.009, 10, false);
  const pathMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
  });
  const pathMesh = new THREE.Mesh(pathGeom, pathMat);
  pathwayGroup.add(pathMesh);

  // Trajectory depth clearance rings
  const ringGeom = new THREE.TorusGeometry(0.024, 0.003, 8, 20);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  [0.25, 0.55, 0.85].forEach((t) => {
    const pt = pathCurve.getPoint(t);
    const ring = new THREE.Mesh(ringGeom, ringMat);
    ring.position.copy(pt);
    ring.lookAt(pathCurve.getPoint(Math.min(1, t + 0.05)));
    pathwayGroup.add(ring);
  });

  holographicGuidanceGroup.add(pathwayGroup);

  // =========================================================================
  // MOVING HOLOGRAPHIC SCANLINE PLANE (Oscillates vertically through brain)
  // =========================================================================
  const scanGeom = new THREE.PlaneGeometry(0.65, 0.65);
  scanGeom.rotateX(Math.PI / 2);
  const scanMat = new THREE.MeshBasicMaterial({
    color: 0x00e5ff,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const hologramScanPlane = new THREE.Mesh(scanGeom, scanMat);
  hologramScanPlane.position.set(0, 0, 0);
  holographicGuidanceGroup.add(hologramScanPlane);

  // =========================================================================
  // PROJECTED CYAN LIGHTING ILLUMINATING PATIENT'S HEAD
  // (Visibly illuminates the head, face and pillow when HOLOGRAM ON is active)
  // =========================================================================
  // 1. Omnidirectional cyan projected point light originating at the brain hologram
  const projectedPointLight = new THREE.PointLight(0x00e5ff, 3.8, 3.0, 1.2);
  projectedPointLight.name = 'HologramCyanPointLight';
  projectedPointLight.position.set(0, 1.95, -0.88);
  projectedPointLight.castShadow = true;
  projectedPointLight.shadow.bias = -0.001;

  // 2. Focused cyan spot light projector aimed downward directly onto the patient's head
  const projectedSpotLight = new THREE.SpotLight(0x38bdf8, 3.2, 3.2, Math.PI / 3.8, 0.55, 1.2);
  projectedSpotLight.name = 'HologramCyanSpotLight';
  projectedSpotLight.position.set(0, 2.45, -0.88);
  projectedSpotLight.target.position.set(0, 1.36, -0.88);
  projectedSpotLight.castShadow = false;

  return {
    holographicGuidanceGroup,
    hologramLayers,
    hologramScanPlane,
    projectedPointLight,
    projectedSpotLight,
  };
}
