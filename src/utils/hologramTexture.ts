import * as THREE from 'three';

export function createHologramScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  // Wide rectangular 2.32:1 aspect ratio matching reference image HUD
  canvas.width = 2320;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d')!;

  // =========================================================================
  // 1. BACKGROUND & FUTURISTIC MEDICAL GRID
  // =========================================================================
  // Deep medical dark navy-blue background
  ctx.fillStyle = '#040d1e';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle background grid
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
  ctx.lineWidth = 1;
  const gridStep = 40;
  for (let x = 0; x < canvas.width; x += gridStep) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += gridStep) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Outer glowing cyan border frame with corner brackets
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  // Accent corner brackets
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 6;
  const cLen = 42;
  // Top-Left
  ctx.beginPath();
  ctx.moveTo(18, 18 + cLen);
  ctx.lineTo(18, 18);
  ctx.lineTo(18 + cLen, 18);
  ctx.stroke();
  // Top-Right
  ctx.beginPath();
  ctx.moveTo(canvas.width - 18 - cLen, 18);
  ctx.lineTo(canvas.width - 18, 18);
  ctx.lineTo(canvas.width - 18, 18 + cLen);
  ctx.stroke();
  // Bottom-Left
  ctx.beginPath();
  ctx.moveTo(18, canvas.height - 18 - cLen);
  ctx.lineTo(18, canvas.height - 18);
  ctx.lineTo(18 + cLen, canvas.height - 18);
  ctx.stroke();
  // Bottom-Right
  ctx.beginPath();
  ctx.moveTo(canvas.width - 18 - cLen, canvas.height - 18);
  ctx.lineTo(canvas.width - 18, canvas.height - 18);
  ctx.lineTo(canvas.width - 18, canvas.height - 18 - cLen);
  ctx.stroke();

  // Helper for drawing rounded rectangles
  const roundRect = (
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill = true,
    stroke = true
  ) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  };

  // =========================================================================
  // 2. LEFT PANEL: "3D BRAIN ANATOMICAL REGISTRATION"
  // =========================================================================
  const leftX = 40;
  const leftY = 40;
  const leftW = 1290;
  const leftH = 920;

  // Outer border of left panel
  ctx.fillStyle = 'rgba(6, 21, 48, 0.45)';
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
  ctx.lineWidth = 2;
  roundRect(leftX, leftY, leftW, leftH, 10, true, true);

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('3D BRAIN ANATOMICAL REGISTRATION', leftX + 28, leftY + 44);

  // Technical coordinate markers along border
  ctx.fillStyle = 'rgba(0, 229, 255, 0.6)';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('R', leftX + leftW - 35, leftY + 700);
  ctx.fillText('L', leftX + 25, leftY + 700);
  ctx.fillText('A', leftX + 25, leftY + 80);
  ctx.fillText('P', leftX + leftW - 35, leftY + 80);

  // -------------------------------------------------------------------------
  // 2A. 3D ANATOMICAL BRAIN VISUALIZATION (Cerebrum, Gyri, Sulci, Cerebellum)
  // -------------------------------------------------------------------------
  ctx.save();
  // Clip region for brain graphics
  ctx.beginPath();
  ctx.rect(leftX + 20, leftY + 60, 940, 780);
  ctx.clip();

  const brainCenterX = leftX + 440;
  const brainCenterY = leftY + 430;

  // Luminous radial glow behind the brain
  const brainGlow = ctx.createRadialGradient(brainCenterX, brainCenterY, 60, brainCenterX, brainCenterY, 380);
  brainGlow.addColorStop(0, 'rgba(0, 229, 255, 0.14)');
  brainGlow.addColorStop(0.5, 'rgba(2, 132, 199, 0.08)');
  brainGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = brainGlow;
  ctx.fillRect(leftX + 20, leftY + 60, 940, 780);

  // Cerebral cortex base mass
  ctx.fillStyle = 'rgba(3, 40, 78, 0.55)';
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  // Lateral profile of cerebral cortex
  ctx.moveTo(brainCenterX - 320, brainCenterY + 40); // frontal pole
  ctx.bezierCurveTo(brainCenterX - 330, brainCenterY - 140, brainCenterX - 220, brainCenterY - 260, brainCenterX - 50, brainCenterY - 280); // frontal arch
  ctx.bezierCurveTo(brainCenterX + 100, brainCenterY - 290, brainCenterX + 240, brainCenterY - 220, brainCenterX + 280, brainCenterY - 120); // parietal peak
  ctx.bezierCurveTo(brainCenterX + 320, brainCenterY - 40, brainCenterX + 330, brainCenterY + 80, brainCenterX + 290, brainCenterY + 160); // occipital pole
  ctx.bezierCurveTo(brainCenterX + 240, brainCenterY + 220, brainCenterX + 160, brainCenterY + 220, brainCenterX + 120, brainCenterY + 180); // temporal notch
  ctx.bezierCurveTo(brainCenterX + 60, brainCenterY + 240, brainCenterX - 60, brainCenterY + 240, brainCenterX - 140, brainCenterY + 180); // temporal bottom
  ctx.bezierCurveTo(brainCenterX - 240, brainCenterY + 160, brainCenterX - 310, brainCenterY + 110, brainCenterX - 320, brainCenterY + 40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cerebellum (posterior-inferior with distinct horizontal folia banding)
  ctx.fillStyle = 'rgba(2, 30, 60, 0.65)';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(brainCenterX + 160, brainCenterY + 240, 110, 70, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horizontal cerebellar folia striations
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1.5;
  for (let f = -50; f <= 50; f += 12) {
    ctx.beginPath();
    ctx.ellipse(brainCenterX + 160, brainCenterY + 240 + f, 95 - Math.abs(f) * 0.8, 12, 0.15, 0, Math.PI);
    ctx.stroke();
  }

  // Brainstem projecting downward
  ctx.fillStyle = 'rgba(2, 40, 75, 0.7)';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(brainCenterX + 50, brainCenterY + 200);
  ctx.lineTo(brainCenterX + 70, brainCenterY + 360);
  ctx.lineTo(brainCenterX + 120, brainCenterY + 360);
  ctx.lineTo(brainCenterX + 110, brainCenterY + 210);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dense, intricate gyri & sulci curves across the cerebrum (matching image.png)
  const drawGyrus = (points: [number, number][], strokeColor = 'rgba(0, 229, 255, 0.7)', width = 2.2) => {
    if (points.length < 2) return;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length - 1; i++) {
      const xc = (points[i][0] + points[i + 1][0]) / 2;
      const yc = (points[i][1] + points[i + 1][1]) / 2;
      ctx.quadraticCurveTo(points[i][0], points[i][1], xc, yc);
    }
    ctx.lineTo(points[points.length - 1][0], points[points.length - 1][1]);
    ctx.stroke();
  };

  // Precentral and postcentral sulci, Sylvian fissure, and cortical convolutions
  const gyriPaths: [number, number][][] = [
    // Sylvian fissure
    [[brainCenterX - 220, brainCenterY + 70], [brainCenterX - 140, brainCenterY + 60], [brainCenterX - 40, brainCenterY + 40], [brainCenterX + 60, brainCenterY - 10], [brainCenterX + 160, brainCenterY - 20]],
    // Superior frontal gyri
    [[brainCenterX - 280, brainCenterY - 40], [brainCenterX - 240, brainCenterY - 100], [brainCenterX - 180, brainCenterY - 160], [brainCenterX - 100, brainCenterY - 200], [brainCenterX - 20, brainCenterY - 210]],
    [[brainCenterX - 290, brainCenterY], [brainCenterX - 220, brainCenterY - 60], [brainCenterX - 140, brainCenterY - 110], [brainCenterX - 60, brainCenterY - 140], [brainCenterX + 30, brainCenterY - 150]],
    // Central sulcus
    [[brainCenterX - 60, brainCenterY - 270], [brainCenterX - 40, brainCenterY - 180], [brainCenterX - 20, brainCenterY - 90], [brainCenterX + 10, brainCenterY - 10]],
    // Postcentral gyrus
    [[brainCenterX + 30, brainCenterY - 265], [brainCenterX + 40, brainCenterY - 180], [brainCenterX + 60, brainCenterY - 80], [brainCenterX + 80, brainCenterY + 10]],
    // Parietal lobules
    [[brainCenterX + 100, brainCenterY - 250], [brainCenterX + 130, brainCenterY - 180], [brainCenterX + 170, brainCenterY - 110], [brainCenterX + 220, brainCenterY - 60]],
    [[brainCenterX + 170, brainCenterY - 230], [brainCenterX + 200, brainCenterY - 160], [brainCenterX + 240, brainCenterY - 90], [brainCenterX + 270, brainCenterY - 20]],
    // Occipital gyri
    [[brainCenterX + 230, brainCenterY - 150], [brainCenterX + 270, brainCenterY - 90], [brainCenterX + 290, brainCenterY + 10], [brainCenterX + 260, brainCenterY + 90]],
    [[brainCenterX + 180, brainCenterY - 50], [brainCenterX + 220, brainCenterY + 20], [brainCenterX + 260, brainCenterY + 70], [brainCenterX + 230, brainCenterY + 130]],
    // Temporal gyri
    [[brainCenterX - 210, brainCenterY + 110], [brainCenterX - 140, brainCenterY + 120], [brainCenterX - 50, brainCenterY + 110], [brainCenterX + 40, brainCenterY + 80]],
    [[brainCenterX - 190, brainCenterY + 150], [brainCenterX - 110, brainCenterY + 160], [brainCenterX - 20, brainCenterY + 150], [brainCenterX + 60, brainCenterY + 130]],
  ];

  gyriPaths.forEach((pts) => drawGyrus(pts, '#38bdf8', 2.4));

  // Secondary fine sulcal wrinkles
  for (let s = 0; s < 24; s++) {
    const rx = brainCenterX - 240 + Math.random() * 460;
    const ry = brainCenterY - 220 + Math.random() * 380;
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(rx, ry, 18 + Math.random() * 16, Math.random() * Math.PI, Math.random() * Math.PI * 2);
    ctx.stroke();
  }

  // -------------------------------------------------------------------------
  // 2B. SIMULATED BRAIN TUMOR (BRIGHT RED, CORAL-ORANGE, YELLOW CORE)
  // Positioned in fronto-parietal region matching reference image exactly
  // -------------------------------------------------------------------------
  const tumorX = brainCenterX + 95;
  const tumorY = brainCenterY - 85;
  const tumorR = 64;

  // Luminous red/coral halo glow
  const tumorHalo = ctx.createRadialGradient(tumorX, tumorY, 15, tumorX, tumorY, 130);
  tumorHalo.addColorStop(0, 'rgba(255, 0, 85, 0.65)');
  tumorHalo.addColorStop(0.4, 'rgba(239, 68, 68, 0.45)');
  tumorHalo.addColorStop(0.7, 'rgba(249, 115, 22, 0.2)');
  tumorHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = tumorHalo;
  ctx.beginPath();
  ctx.arc(tumorX, tumorY, 130, 0, Math.PI * 2);
  ctx.fill();

  // Multi-tier radial gradient tumor body
  const tumorBody = ctx.createRadialGradient(tumorX - 8, tumorY - 8, 8, tumorX, tumorY, tumorR);
  tumorBody.addColorStop(0, '#ffffff'); // intense center point
  tumorBody.addColorStop(0.18, '#fef08a'); // golden yellow
  tumorBody.addColorStop(0.42, '#f97316'); // fiery coral orange
  tumorBody.addColorStop(0.75, '#ef4444'); // vibrant crimson red
  tumorBody.addColorStop(1, '#b91c1c'); // deep ruby red edge
  ctx.fillStyle = tumorBody;
  ctx.beginPath();
  ctx.arc(tumorX, tumorY, tumorR, 0, Math.PI * 2);
  ctx.fill();

  // Hyper-cellular convoluted lobule ridges inside tumor
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.8)';
  ctx.lineWidth = 2.0;
  for (let l = 0; l < 8; l++) {
    const angle = (l / 8) * Math.PI * 2;
    const lx = tumorX + Math.cos(angle) * (tumorR * 0.45);
    const ly = tumorY + Math.sin(angle) * (tumorR * 0.45);
    ctx.beginPath();
    ctx.arc(lx, ly, tumorR * 0.35, 0, Math.PI * 2);
    ctx.stroke();
  }

  // -------------------------------------------------------------------------
  // 2C. CYAN RETICLE TARGETING FRAME, CROSSHAIRS & SCANNING LINES
  // -------------------------------------------------------------------------
  // Large cyan crosshairs through tumor center extending across brain
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.85)';
  ctx.lineWidth = 1.8;
  // Horizontal crosshair line
  ctx.beginPath();
  ctx.moveTo(leftX + 40, tumorY);
  ctx.lineTo(leftX + 960, tumorY);
  ctx.stroke();
  // Vertical crosshair line
  ctx.beginPath();
  ctx.moveTo(tumorX, leftY + 80);
  ctx.lineTo(tumorX, leftY + 820);
  ctx.stroke();

  // Square targeting box around the tumor
  const boxSize = 160;
  const boxLeft = tumorX - boxSize / 2;
  const boxTop = tumorY - boxSize / 2;
  ctx.strokeStyle = '#00e5ff';
  ctx.lineWidth = 2.4;

  // Targeting corner brackets
  const tBracket = 28;
  // Top-left
  ctx.beginPath();
  ctx.moveTo(boxLeft, boxTop + tBracket);
  ctx.lineTo(boxLeft, boxTop);
  ctx.lineTo(boxLeft + tBracket, boxTop);
  ctx.stroke();
  // Top-right
  ctx.beginPath();
  ctx.moveTo(boxLeft + boxSize - tBracket, boxTop);
  ctx.lineTo(boxLeft + boxSize, boxTop);
  ctx.lineTo(boxLeft + boxSize, boxTop + tBracket);
  ctx.stroke();
  // Bottom-left
  ctx.beginPath();
  ctx.moveTo(boxLeft, boxTop + boxSize - tBracket);
  ctx.lineTo(boxLeft, boxTop + boxSize);
  ctx.lineTo(boxLeft + tBracket, boxTop + boxSize);
  ctx.stroke();
  // Bottom-right
  ctx.beginPath();
  ctx.moveTo(boxLeft + boxSize - tBracket, boxTop + boxSize);
  ctx.lineTo(boxLeft + boxSize, boxTop + boxSize);
  ctx.lineTo(boxLeft + boxSize, boxTop + boxSize - tBracket);
  ctx.stroke();

  // Coordinate tick marks on targeting box
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  for (let k = -60; k <= 60; k += 20) {
    if (k !== 0) {
      // Top & bottom ticks
      ctx.beginPath();
      ctx.moveTo(tumorX + k, boxTop - 5);
      ctx.lineTo(tumorX + k, boxTop + 5);
      ctx.moveTo(tumorX + k, boxTop + boxSize - 5);
      ctx.lineTo(tumorX + k, boxTop + boxSize + 5);
      ctx.stroke();
      // Left & right ticks
      ctx.beginPath();
      ctx.moveTo(boxLeft - 5, tumorY + k);
      ctx.lineTo(boxLeft + 5, tumorY + k);
      ctx.moveTo(boxLeft + boxSize - 5, tumorY + k);
      ctx.lineTo(boxLeft + boxSize + 5, tumorY + k);
      ctx.stroke();
    }
  }

  // Concentric targeting rings
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(tumorX, tumorY, 95, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore(); // restore clipping

  // -------------------------------------------------------------------------
  // 2D. THREE BRAIN SCAN PANELS: AXIAL, CORONAL, SAGITTAL
  // -------------------------------------------------------------------------
  const scanX = leftX + 975;
  const scanW = 280;
  const scanH = 236;
  const scanGap = 24;

  const drawMriViewport = (
    title: string,
    x: number,
    y: number,
    sliceType: 'axial' | 'coronal' | 'sagittal'
  ) => {
    // Title
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title, x + 6, y - 8);

    // Viewport card
    ctx.fillStyle = 'rgba(2, 10, 24, 0.75)';
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 1.5;
    roundRect(x, y, scanW, scanH, 6, true, true);

    const mriCenterX = x + scanW / 2;
    const mriCenterY = y + scanH / 2;

    // Head / brain MRI slice silhouette (grayscale with cyan tint)
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + 4, y + 4, scanW - 8, scanH - 8);
    ctx.clip();

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.fillStyle = 'rgba(15, 30, 55, 0.8)';
    ctx.lineWidth = 2;

    let tumorTargetX = mriCenterX + 28;
    let tumorTargetY = mriCenterY - 26;

    if (sliceType === 'axial') {
      // Horizontal axial oval
      ctx.beginPath();
      ctx.ellipse(mriCenterX, mriCenterY, 82, 95, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Ventricles
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(mriCenterX - 18, mriCenterY, 8, 28, 0.1, 0, Math.PI * 2);
      ctx.ellipse(mriCenterX + 18, mriCenterY, 8, 28, -0.1, 0, Math.PI * 2);
      ctx.stroke();

      tumorTargetX = mriCenterX + 24;
      tumorTargetY = mriCenterY - 34;
    } else if (sliceType === 'coronal') {
      // Coronal arched profile
      ctx.beginPath();
      ctx.moveTo(mriCenterX - 75, mriCenterY + 80);
      ctx.quadraticCurveTo(mriCenterX - 85, mriCenterY - 80, mriCenterX, mriCenterY - 90);
      ctx.quadraticCurveTo(mriCenterX + 85, mriCenterY - 80, mriCenterX + 75, mriCenterY + 80);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Ventricles & sulcal lines
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
      ctx.beginPath();
      ctx.moveTo(mriCenterX, mriCenterY - 40);
      ctx.lineTo(mriCenterX, mriCenterY + 40);
      ctx.stroke();

      tumorTargetX = mriCenterX + 28;
      tumorTargetY = mriCenterY - 24;
    } else {
      // Sagittal profile of head, nose, chin, and brain
      ctx.beginPath();
      ctx.moveTo(mriCenterX - 45, mriCenterY - 85);
      ctx.quadraticCurveTo(mriCenterX + 60, mriCenterY - 85, mriCenterX + 70, mriCenterY);
      ctx.quadraticCurveTo(mriCenterX + 65, mriCenterY + 70, mriCenterX + 35, mriCenterY + 85);
      ctx.lineTo(mriCenterX - 20, mriCenterY + 85);
      ctx.lineTo(mriCenterX - 40, mriCenterY + 45); // chin
      ctx.lineTo(mriCenterX - 55, mriCenterY + 25); // mouth
      ctx.lineTo(mriCenterX - 75, mriCenterY); // nose
      ctx.lineTo(mriCenterX - 50, mriCenterY - 25); // brow
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      tumorTargetX = mriCenterX + 18;
      tumorTargetY = mriCenterY - 30;
    }

    // Highlighting simulated tumor region (glowing red/orange)
    const mriTumorGrad = ctx.createRadialGradient(
      tumorTargetX,
      tumorTargetY,
      2,
      tumorTargetX,
      tumorTargetY,
      22
    );
    mriTumorGrad.addColorStop(0, '#fef08a');
    mriTumorGrad.addColorStop(0.35, '#f97316');
    mriTumorGrad.addColorStop(0.7, '#ef4444');
    mriTumorGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = mriTumorGrad;
    ctx.beginPath();
    ctx.arc(tumorTargetX, tumorTargetY, 22, 0, Math.PI * 2);
    ctx.fill();

    // Crosshair reticle in slice viewport
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tumorTargetX - 22, tumorTargetY);
    ctx.lineTo(tumorTargetX + 22, tumorTargetY);
    ctx.moveTo(tumorTargetX, tumorTargetY - 22);
    ctx.lineTo(tumorTargetX, tumorTargetY + 22);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(tumorTargetX, tumorTargetY, 14, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  };

  const startMriY = leftY + 80;
  drawMriViewport('AXIAL', scanX, startMriY, 'axial');
  drawMriViewport('CORONAL', scanX, startMriY + scanH + scanGap, 'coronal');
  drawMriViewport('SAGITTAL', scanX, startMriY + (scanH + scanGap) * 2, 'sagittal');

  // -------------------------------------------------------------------------
  // 2E. LEGEND (BOTTOM-LEFT OF 3D BRAIN REGISTRATION PANEL)
  // -------------------------------------------------------------------------
  const legendStartY = leftY + 770;
  const legendItems = [
    { label: 'BRAIN TUMOR (SEGMENTED)', color: '#ef4444' },
    { label: 'CRITICAL BRAIN STRUCTURES', color: '#00e5ff' },
    { label: 'SURGICAL TARGET ZONE', color: '#facc15' },
    { label: 'SAFE TRAJECTORY', color: '#10b981' },
  ];

  legendItems.forEach((item, idx) => {
    const ly = legendStartY + idx * 30;
    // Circular color pill
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(leftX + 45, ly + 6, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 14px "JetBrains Mono", monospace';
    ctx.fillText(item.label, leftX + 65, ly + 11);
  });

  // =========================================================================
  // 3. RIGHT PANEL: "AI NAVIGATION & GUIDANCE STATUS"
  // =========================================================================
  const rightX = leftX + leftW + 35;
  const rightY = 40;
  const rightW = 910;
  const rightH = 920;

  // Title
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AI NAVIGATION & GUIDANCE STATUS', rightX + 8, rightY + 36);

  // Status Cards definition matching reference screenshot exactly
  interface StatusCard {
    iconType: 'brain' | 'crosshair' | 'navigation' | 'shield';
    title: string;
    subtitle: string;
    badgeText: string;
  }

  const cards: StatusCard[] = [
    {
      iconType: 'brain',
      title: 'BRAIN TUMOR DETECTION',
      subtitle: 'AI MODEL: GliomaNet Pro',
      badgeText: 'CONFIRMED',
    },
    {
      iconType: 'crosshair',
      title: '3D SPATIAL REGISTRATION',
      subtitle: 'PATIENT MRI → REAL-TIME ALIGNMENT',
      badgeText: 'COMPLETED',
    },
    {
      iconType: 'navigation',
      title: 'SURGICAL TRAJECTORY PLANNING',
      subtitle: 'OPTIMAL APPROACH PATH',
      badgeText: 'READY',
    },
    {
      iconType: 'shield',
      title: 'CRITICAL STRUCTURE MAPPING',
      subtitle: 'MOTOR CORTEX, VESSELS, ELOQUENT AREAS',
      badgeText: 'ACTIVE',
    },
  ];

  const cardW = rightW - 16;
  const cardH = 98;
  const cardStartY = rightY + 65;
  const cardGap = 20;

  cards.forEach((card, idx) => {
    const cy = cardStartY + idx * (cardH + cardGap);

    // Card background & glowing border
    ctx.fillStyle = 'rgba(6, 22, 50, 0.65)';
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.45)';
    ctx.lineWidth = 1.6;
    roundRect(rightX, cy, cardW, cardH, 10, true, true);

    // Icon container (left)
    const iconBoxSize = 56;
    const iconBoxX = rightX + 22;
    const iconBoxY = cy + (cardH - iconBoxSize) / 2;
    ctx.fillStyle = 'rgba(2, 132, 199, 0.2)';
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.7)';
    ctx.lineWidth = 1.4;
    roundRect(iconBoxX, iconBoxY, iconBoxSize, iconBoxSize, 8, true, true);

    // Draw futuristic icon inside box
    const icx = iconBoxX + iconBoxSize / 2;
    const icy = iconBoxY + iconBoxSize / 2;
    ctx.strokeStyle = '#00e5ff';
    ctx.fillStyle = '#00e5ff';
    ctx.lineWidth = 2.0;

    if (card.iconType === 'brain') {
      // Stylized brain lobes
      ctx.beginPath();
      ctx.arc(icx - 7, icy - 3, 10, Math.PI * 0.5, Math.PI * 1.8);
      ctx.arc(icx + 7, icy - 3, 10, Math.PI * 1.2, Math.PI * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(icx, icy + 4, 8, 0, Math.PI);
      ctx.stroke();
    } else if (card.iconType === 'crosshair') {
      // Crosshair / target
      ctx.beginPath();
      ctx.arc(icx, icy, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(icx - 18, icy);
      ctx.lineTo(icx + 18, icy);
      ctx.moveTo(icx, icy - 18);
      ctx.lineTo(icx, icy + 18);
      ctx.stroke();
    } else if (card.iconType === 'navigation') {
      // Navigation arrowhead
      ctx.beginPath();
      ctx.moveTo(icx + 14, icy - 14);
      ctx.lineTo(icx - 14, icy);
      ctx.lineTo(icx - 4, icy + 4);
      ctx.lineTo(icx - 14, icy + 14);
      ctx.lineTo(icx + 14, icy - 14);
      ctx.stroke();
    } else {
      // Shield / warning alert
      ctx.beginPath();
      ctx.moveTo(icx, icy - 14);
      ctx.lineTo(icx + 14, icy - 6);
      ctx.lineTo(icx + 10, icy + 12);
      ctx.lineTo(icx, icy + 16);
      ctx.lineTo(icx - 10, icy + 12);
      ctx.lineTo(icx - 14, icy - 6);
      ctx.closePath();
      ctx.stroke();
    }

    // Card Title & Subtitle
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(card.title, iconBoxX + iconBoxSize + 22, cy + 40);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '13px "JetBrains Mono", monospace';
    ctx.fillText(card.subtitle, iconBoxX + iconBoxSize + 22, cy + 68);

    // Right Badge: Confirmation / Status
    ctx.fillStyle = '#00e5ff';
    ctx.font = 'bold 16px "JetBrains Mono", monospace';
    const badgeW = ctx.measureText(card.badgeText).width;
    const badgeX = rightX + cardW - badgeW - 65;
    ctx.fillText(card.badgeText, badgeX, cy + 54);

    // Circle Checkmark icon on right
    const chkX = rightX + cardW - 40;
    const chkY = cy + 48;
    ctx.strokeStyle = '#00e5ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(chkX, chkY, 14, 0, Math.PI * 2);
    ctx.stroke();

    // Checkmark tick
    ctx.beginPath();
    ctx.moveTo(chkX - 6, chkY);
    ctx.lineTo(chkX - 2, chkY + 5);
    ctx.lineTo(chkX + 7, chkY - 5);
    ctx.stroke();
  });

  // -------------------------------------------------------------------------
  // 3B. CAUTION: ELOQUENT BRAIN AREA NEARBY (RED ALERT CARD)
  // -------------------------------------------------------------------------
  const cautionY = cardStartY + cards.length * (cardH + cardGap) + 10;
  const cautionH = 142;

  // Red glow background & border
  ctx.fillStyle = 'rgba(76, 12, 18, 0.72)';
  ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
  ctx.lineWidth = 2.4;
  roundRect(rightX, cautionY, cardW, cautionH, 10, true, true);

  // Warning triangle icon
  const warnIconX = rightX + 44;
  const warnIconY = cautionY + 48;
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(warnIconX, warnIconY - 24);
  ctx.lineTo(warnIconX + 24, warnIconY + 18);
  ctx.lineTo(warnIconX - 24, warnIconY + 18);
  ctx.closePath();
  ctx.stroke();

  // Exclamation mark
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(warnIconX - 2.5, warnIconY - 12, 5, 16);
  ctx.beginPath();
  ctx.arc(warnIconX, warnIconY + 10, 3, 0, Math.PI * 2);
  ctx.fill();

  // Caution Heading
  ctx.fillStyle = '#f87171';
  ctx.font = 'bold 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CAUTION: ELOQUENT BRAIN AREA NEARBY', warnIconX + 42, cautionY + 44);

  // Caution Text
  ctx.fillStyle = '#fecaca';
  ctx.font = '15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Maintain safe distance from motor cortex and major vessels.',
    warnIconX + 42,
    cautionY + 78
  );
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'AI guidance active for real-time risk prevention.',
    warnIconX + 42,
    cautionY + 106
  );

  // -------------------------------------------------------------------------
  // 3C. AI REGISTRATION ACCURACY READOUT & PROTOTYPE DEMO INDICATOR
  // -------------------------------------------------------------------------
  const accuracyY = cautionY + cautionH + 32;

  // Bar chart / signal strength icon
  ctx.fillStyle = '#00e5ff';
  const barX = rightX + 16;
  const barY = accuracyY - 16;
  ctx.fillRect(barX, barY + 12, 5, 10);
  ctx.fillRect(barX + 8, barY + 7, 5, 15);
  ctx.fillRect(barX + 16, barY + 2, 5, 20);
  ctx.fillRect(barX + 24, barY - 3, 5, 25);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('AI REGISTRATION ACCURACY:', barX + 42, accuracyY);

  ctx.fillStyle = '#00e5ff';
  ctx.font = 'bold 19px "JetBrains Mono", monospace';
  ctx.fillText('0.7 mm (Sub-millimeter)', barX + 320, accuracyY);

  // Prototype demonstration watermark
  ctx.fillStyle = '#64748b';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText(
    'SIMULATED DEMONSTRATION DATA // RESEARCH PROTOTYPE INTERFACE // NON-DIAGNOSTIC',
    rightX + 16,
    accuracyY + 42
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a high-resolution laparoscopic video feed texture
 * for the surgeon console's external visualization monitor.
 */
export function createEndoscopicMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  // 1. Surgical Cavity Base Background
  const bgGrad = ctx.createRadialGradient(512, 320, 80, 512, 320, 580);
  bgGrad.addColorStop(0, '#5b1d24'); // illuminated center tissue
  bgGrad.addColorStop(0.35, '#3b1217'); // organ tissue tone
  bgGrad.addColorStop(0.7, '#22080c'); // darker peritoneal cavity
  bgGrad.addColorStop(1, '#0c0204'); // peripheral shadow
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Anatomical tissue textures (liver / peritoneal folds)
  ctx.save();
  // Large tissue lobe curve
  ctx.beginPath();
  ctx.moveTo(120, 480);
  ctx.bezierCurveTo(280, 340, 520, 360, 680, 300);
  ctx.bezierCurveTo(820, 240, 940, 290, 1024, 380);
  ctx.lineTo(1024, 640);
  ctx.lineTo(120, 640);
  ctx.closePath();
  ctx.fillStyle = 'rgba(168, 50, 67, 0.45)';
  ctx.fill();

  // Tissue sheen / specular highlight
  const sheenGrad = ctx.createRadialGradient(500, 310, 20, 500, 310, 240);
  sheenGrad.addColorStop(0, 'rgba(255, 200, 210, 0.35)');
  sheenGrad.addColorStop(0.5, 'rgba(210, 100, 120, 0.15)');
  sheenGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = sheenGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Branching micro-vascular capillary network
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(420, 460);
  ctx.quadraticCurveTo(480, 390, 530, 360);
  ctx.quadraticCurveTo(590, 330, 640, 340);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(480, 390);
  ctx.quadraticCurveTo(510, 340, 540, 320);
  ctx.moveTo(530, 360);
  ctx.quadraticCurveTo(560, 380, 610, 390);
  ctx.stroke();

  // 3. AI resection margin boundary overlay (Emerald dotted contour)
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#10b981';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.ellipse(540, 340, 95, 65, -0.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;

  // AI Target Label
  ctx.fillStyle = '#10b981';
  ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText('TARGET LESION [AI MARGIN: 2.8mm CLEAR]', 430, 255);

  // 4. Robotic Micro-Instruments operating in the field
  // Left Instrument: Maryland Bipolar Forceps shaft and micro-jaws
  ctx.save();
  ctx.translate(260, 480);
  ctx.rotate(0.65);
  // Shaft
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-14, 0, 28, 300);
  ctx.fillStyle = '#475569';
  ctx.fillRect(-14, 0, 6, 300); // shadow edge
  // Wrist joint clevis
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  // Micro jaws (open forceps)
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(-6, -45);
  ctx.lineTo(-1, -40);
  ctx.lineTo(-2, -4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(2, -4);
  ctx.lineTo(8, -42);
  ctx.lineTo(13, -37);
  ctx.lineTo(8, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Right Instrument: Curved Monopolar Scissors / Needle Driver
  ctx.save();
  ctx.translate(760, 480);
  ctx.rotate(-0.6);
  // Shaft
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(-14, 0, 28, 300);
  ctx.fillStyle = '#475569';
  ctx.fillRect(8, 0, 6, 300);
  // Wrist clevis
  ctx.fillStyle = '#cbd5e1';
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  // Curved blades
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.quadraticCurveTo(-14, -30, -5, -48);
  ctx.lineTo(-1, -40);
  ctx.lineTo(-2, -4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.quadraticCurveTo(8, -25, 4, -44);
  ctx.lineTo(1, -38);
  ctx.lineTo(1, -4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();

  // 5. High-Resolution Medical HUD Overlay
  // Top Banner Bar
  ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
  ctx.fillRect(0, 0, canvas.width, 48);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, canvas.width, 48);

  // Live Rec indicator
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(26, 24, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 14px "JetBrains Mono", monospace';
  ctx.fillText('LIVE 3D 4K ULTRA-HD', 44, 29);

  ctx.fillStyle = '#10b981';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('60.0 FPS · LATENCY: 1.6ms · SURGICAL FEED 01', 250, 29);

  ctx.fillStyle = '#38bdf8';
  ctx.fillText('OPTICAL ZOOM: 2.4X · FIELD: 85°', 740, 29);

  // Reticle Crosshairs in Center
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(512, 320, 36, 0, Math.PI * 2);
  ctx.moveTo(512, 270);
  ctx.lineTo(512, 370);
  ctx.moveTo(462, 320);
  ctx.lineTo(562, 320);
  ctx.stroke();

  // Bottom Telemetry Dock
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(0, canvas.height - 52, canvas.width, 52);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.strokeRect(0, canvas.height - 52, canvas.width, 52);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px "JetBrains Mono", monospace';
  ctx.fillText('MASTER TELEOPERATION CONSOLE // ROBOTIC ARMS ACTIVE', 24, canvas.height - 24);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('HAND CONTROLLERS: ENGAGED | MOTION SCALE: 2:1 MICRO | PEDAL CLUTCH: READY', 430, canvas.height - 24);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Procedural fallback renderer for the 3D Holographic Brain Tumor Navigation display.
 * Renders the full brain silhouette in blue/cyan neon neural tracts and a dense glowing
 * hot pink / red-orange tangled tumor mass centered in the deep brain cortex.
 */
function renderBrainTumorProcedural(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Pure black deep space / dark navy background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient blue volumetric glow behind brain
  const radialGlow = ctx.createRadialGradient(width * 0.52, height * 0.48, 40, width * 0.52, height * 0.48, 380);
  radialGlow.addColorStop(0, 'rgba(14, 165, 233, 0.22)');
  radialGlow.addColorStop(0.5, 'rgba(2, 132, 199, 0.08)');
  radialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = radialGlow;
  ctx.fillRect(0, 0, width, height);

  // Holographic grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 60; x < width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x, height - 40);
    ctx.stroke();
  }
  for (let y = 60; y < height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(width - 40, y);
    ctx.stroke();
  }

  // Lateral Brain Hemisphere Silhouette
  const cx = width * 0.52;
  const cy = height * 0.48;

  ctx.save();
  // Outer brain glowing contour (Cerebrum, Frontal, Parietal, Occipital lobes)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 3.5;
  ctx.shadowColor = '#00e5ff';
  ctx.shadowBlur = 18;

  ctx.beginPath();
  // Frontal lobe (left)
  ctx.moveTo(cx - 320, cy + 20);
  ctx.bezierCurveTo(cx - 360, cy - 80, cx - 310, cy - 220, cx - 140, cy - 240);
  // Parietal lobe (top)
  ctx.bezierCurveTo(cx - 20, cy - 260, cx + 160, cy - 250, cx + 260, cy - 160);
  // Occipital lobe (right rear)
  ctx.bezierCurveTo(cx + 340, cy - 90, cx + 330, cy + 60, cx + 250, cy + 130);
  // Cerebellum (lower right/rear)
  ctx.bezierCurveTo(cx + 210, cy + 220, cx + 110, cy + 230, cx + 40, cy + 160);
  // Brainstem & Temporal lobe base (lower center-left)
  ctx.bezierCurveTo(cx - 20, cy + 250, cx - 60, cy + 260, cx - 80, cy + 140);
  ctx.bezierCurveTo(cx - 160, cy + 160, cx - 270, cy + 130, cx - 320, cy + 20);
  ctx.closePath();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Blue & cyan neural fiber pathways (sulci and white matter tracts)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 1.8;
  const tractCurves = [
    // Frontal to motor strip
    [cx - 300, cy - 20, cx - 220, cy - 140, cx - 120, cy - 180],
    [cx - 280, cy + 40, cx - 180, cy - 60, cx - 60, cy - 130],
    // Superior longitudinal fasciculus
    [cx - 220, cy - 120, cx - 20, cy - 190, cx + 180, cy - 120],
    [cx - 160, cy - 180, cx + 40, cy - 210, cx + 220, cy - 140],
    // Occipital & parietal radiations
    [cx + 260, cy - 80, cx + 190, cy - 30, cx + 120, cy - 10],
    [cx + 240, cy + 40, cx + 160, cy + 60, cx + 90, cy + 40],
    // Temporal lobe tracts
    [cx - 260, cy + 80, cx - 180, cy + 110, cx - 70, cy + 80],
    // Cerebellar folia laminations
    [cx + 70, cy + 170, cx + 140, cy + 195, cx + 200, cy + 175],
    [cx + 80, cy + 190, cx + 130, cy + 215, cx + 185, cy + 195],
  ];

  tractCurves.forEach(([x1, y1, cp1x, cp1y, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cp1x, cp1y, x2, y2);
    ctx.stroke();
  });

  // Glowing neural particle dots
  ctx.fillStyle = 'rgba(186, 230, 253, 0.8)';
  for (let i = 0; i < 90; i++) {
    const angle = (i / 90) * Math.PI * 2;
    const r = 110 + (Math.sin(i * 4) * 70);
    const px = cx + Math.cos(angle) * r * 1.3 - 20;
    const py = cy + Math.sin(angle) * r * 0.85;
    ctx.beginPath();
    ctx.arc(px, py, (i % 3 === 0 ? 2.5 : 1.5), 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. INTENSE GLOWING HOT PINK / RED-ORANGE BRAIN TUMOR (Center Lesion)
  const tx = cx - 15;
  const ty = cy - 25;
  const tumorR = 85;

  // Intense spherical core radial glow
  const tumorGlow = ctx.createRadialGradient(tx, ty, 10, tx, ty, tumorR * 1.8);
  tumorGlow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  tumorGlow.addColorStop(0.2, 'rgba(255, 42, 109, 0.9)');
  tumorGlow.addColorStop(0.5, 'rgba(244, 63, 94, 0.7)');
  tumorGlow.addColorStop(0.8, 'rgba(239, 68, 68, 0.3)');
  tumorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = tumorGlow;
  ctx.beginPath();
  ctx.arc(tx, ty, tumorR * 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Dense tangled filament yarn-ball texture for the tumor mass
  ctx.shadowColor = '#ff2a6d';
  ctx.shadowBlur = 16;
  for (let j = 0; j < 35; j++) {
    ctx.strokeStyle = j % 3 === 0 ? '#ffedd5' : (j % 2 === 0 ? '#ff2a6d' : '#f43f5e');
    ctx.lineWidth = 2.2 + (j % 3) * 0.6;
    ctx.beginPath();
    const startA = (j * 0.35) % (Math.PI * 2);
    const startR = tumorR * (0.3 + (j % 7) * 0.08);
    ctx.moveTo(tx + Math.cos(startA) * startR, ty + Math.sin(startA) * startR);
    for (let seg = 1; seg <= 4; seg++) {
      const a = startA + seg * 1.2;
      const r = tumorR * (0.2 + ((j + seg) % 8) * 0.09);
      ctx.quadraticCurveTo(
        tx + Math.cos(a + 0.6) * (r + 25),
        ty + Math.sin(a + 0.6) * (r + 25),
        tx + Math.cos(a) * r,
        ty + Math.sin(a) * r
      );
    }
    ctx.stroke();
  }
  ctx.shadowBlur = 0;

  // 4. Clinical Neuro-Navigation HUD Overlays
  // Target reticle crosshairs centered on tumor
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(tx, ty, tumorR + 15, 0, Math.PI * 2);
  ctx.moveTo(tx - tumorR - 35, ty);
  ctx.lineTo(tx + tumorR + 35, ty);
  ctx.moveTo(tx, ty - tumorR - 35);
  ctx.lineTo(tx, ty + tumorR + 35);
  ctx.stroke();

  // Corner HUD Telemetry Header
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(40, 35, 340, 75);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
  ctx.strokeRect(40, 35, 340, 75);

  ctx.fillStyle = '#00e5ff';
  ctx.font = 'bold 15px "JetBrains Mono", monospace';
  ctx.fillText('NEURO-NAVIGATION SYSTEM', 56, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('3D HOLOGRAPHIC BRAIN TUMOR MODEL', 56, 82);
  ctx.fillStyle = '#10b981';
  ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText('TARGET: GLIOMA // STATUS: LOCALIZED', 56, 98);

  // Bottom-Left Coordinates Box
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(40, height - 105, 300, 65);
  ctx.strokeStyle = 'rgba(244, 63, 94, 0.5)';
  ctx.strokeRect(40, height - 105, 300, 65);

  ctx.fillStyle = '#f43f5e';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillText('TUMOR ID: A4B7 · VOLUME: 14.8 cm³', 56, height - 80);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px "JetBrains Mono", monospace';
  ctx.fillText('DEPTH: 32.4mm // SURGICAL MARGIN: 2.8mm', 56, height - 60);

  // Bottom-Right Mode Indicator
  ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
  ctx.fillRect(width - 290, height - 65, 250, 42);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
  ctx.strokeRect(width - 290, height - 65, 250, 42);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px "JetBrains Mono", monospace';
  ctx.fillText('SURGEON CONSOLE GUIDANCE // 4K', width - 274, height - 38);

  ctx.restore();
}

/**
 * Creates the high-resolution 3D holographic brain tumor visualization texture
 * for the angled monitor mounted above the robotic surgeon's control console.
 * Displays the 3D holographic brain with glowing pink tumor on a dark background,
 * fitting perfectly within the monitor's screen area without stretching or distortion.
 */
export function createBrainTumorMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  // High-res canvas matching exact screen aspect ratio (0.56 / 0.36 = ~1.555)
  canvas.width = 1120;
  canvas.height = 720;
  const ctx = canvas.getContext('2d')!;

  // 1. Initial solid black background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. High-precision procedural canvas rendering immediately available
  renderBrainTumorProcedural(ctx, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  // 3. Load the exact attached brain tumor hologram image
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    // Pure black background
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate aspect-ratio preserving fit (contain fit)
    const imgAspect = img.width / img.height;
    const canvasAspect = canvas.width / canvas.height;
    let drawW = canvas.width;
    let drawH = canvas.height;
    let drawX = 0;
    let drawY = 0;

    if (imgAspect > canvasAspect) {
      drawW = canvas.width;
      drawH = canvas.width / imgAspect;
      drawY = (canvas.height - drawH) / 2;
    } else {
      drawH = canvas.height;
      drawW = canvas.height * imgAspect;
      drawX = (canvas.width - drawW) / 2;
    }

    // Draw the exact image centered without stretching, cropping, or covering bezel
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    texture.needsUpdate = true;
  };
  img.src = '/images/brain_tumor_hologram.jpg';

  return texture;
}

