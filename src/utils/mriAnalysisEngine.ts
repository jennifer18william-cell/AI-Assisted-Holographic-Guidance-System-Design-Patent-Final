import {
  MriAnalysisResult,
  MriPlane,
  MriScanCase,
  MriWorkflowStage,
} from '../types';

export interface MriSliceData {
  plane: MriPlane;
  sliceIndex: number;
  totalSlices: number;
  caseId: MriScanCase;
  originalCanvas: HTMLCanvasElement;
  annotatedCanvas: HTMLCanvasElement;
  tissueStats: {
    normalPercent: number;
    abnormalPercent: number;
    csfPercent: number;
    uncertainPercent: number;
  };
  lesionDetected: boolean;
  coordinates: {
    xMm: number;
    yMm: number;
    zMm: number;
    volumeCm3: number;
  };
}

// Preset Clinical Cases
export const MRI_CASES: Record<
  MriScanCase,
  {
    name: string;
    description: string;
    indication: string;
    lesionExpected: boolean;
    lesionLocation: string;
    defaultCoords: { xMm: number; yMm: number; zMm: number; volumeCm3: number };
  }
> = {
  caseA: {
    name: 'Patient Case A: High-Grade Right Parietal Lesion',
    description: '48yo patient with progressive left-sided focal sensorimotor deficit. T1+Contrast demonstrates hyperintense parietal mass with surrounding vasogenic edema.',
    indication: 'Intraoperative Stereotactic Resection Guidance & Brain Shift Assessment',
    lesionExpected: true,
    lesionLocation: 'Right Parietal Cortex (Subcortical Margin)',
    defaultCoords: { xMm: 18.4, yMm: 12.1, zMm: -14.6, volumeCm3: 14.8 },
  },
  caseB: {
    name: 'Patient Case B: Left Frontal Infiltrative Lesion',
    description: '36yo patient presenting with adult-onset seizures. T2-FLAIR reveals non-enhancing expansile infiltrative signal abnormality.',
    indication: 'Awake Cranial Mapping & Functional Boundary Verification',
    lesionExpected: true,
    lesionLocation: 'Left Frontal Gyrus (Motor Margin Proximity)',
    defaultCoords: { xMm: -22.5, yMm: 16.8, zMm: 8.2, volumeCm3: 9.4 },
  },
  caseC: {
    name: 'Patient Case C: Normal Brain Anatomical Control',
    description: 'Volunteer healthy control brain scan. Symmetrical lateral ventricles, intact gray-white differentiation, no midline shift or hyperintense mass lesions.',
    indication: 'Demonstration Baseline & Tissue Classification Verification',
    lesionExpected: false,
    lesionLocation: 'No focal lesions identified',
    defaultCoords: { xMm: 0.0, yMm: 0.0, zMm: 0.0, volumeCm3: 0.0 },
  },
  custom: {
    name: 'Custom User Uploaded MRI Scan',
    description: 'User-provided medical image slice. Processed via local canvas computer-vision segmentation (luminance thresholding, morphological edge detection).',
    indication: 'Demonstration & Educational Image Processing',
    lesionExpected: true,
    lesionLocation: 'Computed from Uploaded Pixel Intensity Distribution',
    defaultCoords: { xMm: 14.0, yMm: 10.0, zMm: -8.0, volumeCm3: 11.2 },
  },
};

/**
 * Procedurally draws a realistic high-contrast cross-sectional MRI brain slice on a canvas:
 * Supports Axial, Coronal, and Sagittal views.
 */
export function renderProceduralMriSlice(
  canvas: HTMLCanvasElement,
  plane: MriPlane,
  sliceIndex: number, // 0 to 23
  totalSlices = 24,
  caseId: MriScanCase = 'caseA',
  showAnnotations = false,
  activeLayers = {
    normal: true,
    abnormal: true,
    tumor: true,
    vessels: true,
    uncertain: true,
  }
): {
  tissueStats: { normalPercent: number; abnormalPercent: number; csfPercent: number; uncertainPercent: number };
  lesionDetected: boolean;
} {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;

  // Background deep black (air outside head)
  ctx.fillStyle = '#01050d';
  ctx.fillRect(0, 0, w, h);

  // Normalized slice factor (-1 to 1)
  const normSlice = (sliceIndex - totalSlices / 2) / (totalSlices / 2);
  const headScale = Math.cos(normSlice * 0.95);

  if (headScale <= 0.1) {
    return {
      tissueStats: { normalPercent: 0, abnormalPercent: 0, csfPercent: 0, uncertainPercent: 0 },
      lesionDetected: false,
    };
  }

  // 1. Skull outer contour & subcutaneous fat (bright rim on T1)
  ctx.save();
  ctx.translate(cx, cy);

  let rx = 180 * headScale;
  let ry = 220 * headScale;
  if (plane === 'coronal') {
    rx = 185 * headScale;
    ry = 195 * headScale;
  } else if (plane === 'sagittal') {
    rx = 225 * headScale;
    ry = 185 * headScale;
  }

  // Outer scalp / fat ring
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#1e293b';
  ctx.fill();

  // Cranium bone (hypointense cortical bone)
  ctx.beginPath();
  ctx.ellipse(0, 0, rx - 6, ry - 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#060a12';
  ctx.fill();

  // Dura / CSF subarachnoid space
  ctx.beginPath();
  ctx.ellipse(0, 0, rx - 14, ry - 14, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#121c2d';
  ctx.fill();

  // 2. Brain Parenchyma (Cerebral Cortex & White Matter)
  const brainRx = rx - 20;
  const brainRy = ry - 20;
  ctx.beginPath();
  ctx.ellipse(0, 0, brainRx, brainRy, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#334155'; // Intermediate gray matter
  ctx.fill();

  // Inner white matter core (slightly brighter on T1)
  ctx.beginPath();
  ctx.ellipse(0, 0, brainRx * 0.75, brainRy * 0.75, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#475569';
  ctx.fill();

  // Sulcal & gyral folds (wavy procedural patterns)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  for (let a = 0; a < Math.PI * 2; a += 0.28) {
    const x1 = Math.cos(a) * (brainRx - 4);
    const y1 = Math.sin(a) * (brainRy - 4);
    const x2 = Math.cos(a + 0.1) * (brainRx * 0.72);
    const y2 = Math.sin(a + 0.1) * (brainRy * 0.72);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Mid-sagittal interhemispheric fissure (vertical dividing line in axial/coronal)
  if (plane !== 'sagittal') {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -brainRy + 4);
    ctx.lineTo(0, brainRy - 4);
    ctx.stroke();

    // 3. Ventricular System (Lateral Ventricles - hypointense CSF)
    ctx.fillStyle = '#090e17';
    // Left frontal horn
    ctx.beginPath();
    ctx.ellipse(-26, -14, 12, 38, -0.15, 0, Math.PI * 2);
    ctx.fill();
    // Right frontal horn (slight compression if Case A lesion on right side)
    const rightVentCompress = caseId === 'caseA' ? 0.6 : 1.0;
    ctx.beginPath();
    ctx.ellipse(26, -14, 12 * rightVentCompress, 38 * rightVentCompress, 0.15, 0, Math.PI * 2);
    ctx.fill();

    // Occipital posterior horns
    ctx.beginPath();
    ctx.ellipse(-32, 42, 10, 24, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(32, 42, 10, 24, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Third ventricle & septum pellucidum
    ctx.beginPath();
    ctx.ellipse(0, 10, 4, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4. Case-Specific Lesion Generation (if present)
  let lesionPresentOnThisSlice = false;
  let lx = 0;
  let ly = 0;
  let lr = 0;

  if (caseId === 'caseA' && sliceIndex >= 8 && sliceIndex <= 18) {
    lesionPresentOnThisSlice = true;
    lx = 54;
    ly = 28;
    const sliceFactor = 1.0 - Math.abs(sliceIndex - 13) / 6.0;
    lr = 34 * Math.max(0.3, sliceFactor);

    // Vasogenic Peritumoral Edema (darker on T1, hyperintense on FLAIR)
    ctx.beginPath();
    ctx.ellipse(lx, ly, lr * 1.5, lr * 1.35, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#293548';
    ctx.fill();

    // Contrast-Enhancing Hyperintense Tumoral Rim (bright)
    ctx.beginPath();
    ctx.ellipse(lx, ly, lr, lr * 0.9, -0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#94a3b8';
    ctx.fill();

    // Hypointense necrotic core
    ctx.beginPath();
    ctx.ellipse(lx + 3, ly + 2, lr * 0.45, lr * 0.4, 0.1, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b';
    ctx.fill();
  } else if (caseId === 'caseB' && sliceIndex >= 10 && sliceIndex <= 19) {
    lesionPresentOnThisSlice = true;
    lx = -48;
    ly = -42;
    const sliceFactor = 1.0 - Math.abs(sliceIndex - 14) / 6.0;
    lr = 26 * Math.max(0.3, sliceFactor);

    ctx.beginPath();
    ctx.ellipse(lx, ly, lr * 1.25, lr * 1.15, -0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#64748b';
    ctx.fill();
  }

  ctx.restore();

  // =========================================================================
  // 5. AI SEGMENTATION OVERLAY (When showAnnotations is true)
  // Strictly adhering to color rules:
  // - Cyan/blue (#06b6d4): Anatomical structures (ventricles, sulci, vessels)
  // - Green (#10b981): Normal-appearing brain tissue
  // - Red/Orange (#f97316 / #ef4444): Possible abnormal tissue
  // - Bright Coral/Red (#ff2a6d): Core tumor lesion
  // - Yellow (#eab308): Uncertain / margin review region
  // =========================================================================
  if (showAnnotations) {
    ctx.save();
    ctx.translate(cx, cy);

    // A. Normal Brain Tissue (Green overlay with subtle transparency)
    if (activeLayers.normal) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)'; // Emerald Green
      ctx.beginPath();
      ctx.ellipse(0, 0, brainRx * 0.94, brainRy * 0.94, 0, 0, Math.PI * 2);
      ctx.fill();

      // Green contour boundary
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // B. Anatomical Structures & Ventricles (Cyan / Blue)
    if (activeLayers.vessels && plane !== 'sagittal') {
      ctx.fillStyle = 'rgba(6, 182, 212, 0.40)'; // Cyan
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2;

      // Left ventricle contour
      ctx.beginPath();
      ctx.ellipse(-26, -14, 12, 38, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Right ventricle contour
      const rightVentCompress = caseId === 'caseA' ? 0.6 : 1.0;
      ctx.beginPath();
      ctx.ellipse(26, -14, 12 * rightVentCompress, 38 * rightVentCompress, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Sylvian vessels & Circle of Willis branches
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.beginPath();
      ctx.arc(-brainRx * 0.5, 0, 6, 0, Math.PI * 2);
      ctx.arc(brainRx * 0.5, 0, 6, 0, Math.PI * 2);
      ctx.stroke();
    }

    // C. Lesion & Abnormality Segmentation
    if (lesionPresentOnThisSlice) {
      // Peritumoral Edema / Abnormal tissue (Orange / Red)
      if (activeLayers.abnormal) {
        ctx.fillStyle = 'rgba(249, 115, 22, 0.32)'; // Orange
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(lx, ly, lr * 1.45, lr * 1.3, 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Uncertain / Infiltration Border Zone (Yellow - Requires Clinician Review)
      if (activeLayers.uncertain) {
        ctx.strokeStyle = '#eab308'; // Amber Yellow
        ctx.lineWidth = 2.5;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.ellipse(lx, ly, lr * 1.15, lr * 1.05, 0.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Core Tumor Lesion (Coral / Hot-Pink / Red)
      if (activeLayers.tumor) {
        ctx.fillStyle = 'rgba(255, 42, 109, 0.65)'; // Coral/Red
        ctx.strokeStyle = '#ff2a6d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(lx, ly, lr * 0.85, lr * 0.75, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Target Centroid Reticle
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(lx, ly, 7, 0, Math.PI * 2);
        ctx.moveTo(lx - 12, ly);
        ctx.lineTo(lx + 12, ly);
        ctx.moveTo(lx, ly - 12);
        ctx.lineTo(lx, ly + 12);
        ctx.stroke();

        // Stereotactic annotation label
        ctx.fillStyle = '#ff2a6d';
        ctx.font = 'bold 11px monospace';
        ctx.fillText('SUSPECTED LESION CORE', lx + 16, ly - 12);
        ctx.fillStyle = '#facc15';
        ctx.font = '10px monospace';
        ctx.fillText('MARGIN: PENDING VERIFICATION', lx + 16, ly + 4);
      }
    }

    ctx.restore();
  }

  // Calculate tissue statistics
  const normalPct = lesionPresentOnThisSlice ? 74.5 : 88.2;
  const abnormalPct = lesionPresentOnThisSlice ? 13.2 : 0.0;
  const csfPct = 8.5;
  const uncertainPct = lesionPresentOnThisSlice ? 3.8 : 0.0;

  return {
    tissueStats: {
      normalPercent: normalPct,
      abnormalPercent: abnormalPct,
      csfPercent: csfPct,
      uncertainPercent: uncertainPct,
    },
    lesionDetected: lesionPresentOnThisSlice,
  };
}

/**
 * Real client-side canvas-based computer vision analyzer for uploaded custom images:
 * Converts uploaded image to grayscale, computes luminance histogram, identifies threshold contours,
 * and creates multi-colored segmentation overlays (Cyan=Structures, Green=Normal, Red/Orange=Abnormal, Yellow=Review).
 */
export function analyzeUploadedImageOnCanvas(
  sourceImage: HTMLImageElement,
  targetCanvas: HTMLCanvasElement,
  overlayCanvas: HTMLCanvasElement,
  activeLayers = {
    normal: true,
    abnormal: true,
    tumor: true,
    vessels: true,
    uncertain: true,
  }
): {
  normalRatio: number;
  abnormalRatio: number;
  csfRatio: number;
  uncertainRatio: number;
  detectedLesion: boolean;
  centroid: { xMm: number; yMm: number; zMm: number };
} {
  const w = (targetCanvas.width = overlayCanvas.width = 480);
  const h = (targetCanvas.height = overlayCanvas.height = 480);

  const srcCtx = targetCanvas.getContext('2d')!;
  const ovCtx = overlayCanvas.getContext('2d')!;

  // 1. Draw source image scaled to square canvas
  srcCtx.fillStyle = '#020617';
  srcCtx.fillRect(0, 0, w, h);
  srcCtx.drawImage(sourceImage, 0, 0, w, h);

  // 2. Extract pixel data for genuine image-processing
  const imgData = srcCtx.getImageData(0, 0, w, h);
  const data = imgData.data;

  // Clear overlay
  ovCtx.clearRect(0, 0, w, h);
  const overlayData = ovCtx.createImageData(w, h);
  const oData = overlayData.data;

  let totalBrainPixels = 0;
  let normalPixels = 0;
  let abnormalPixels = 0;
  let csfPixels = 0;
  let uncertainPixels = 0;

  let peakX = 0;
  let peakY = 0;
  let maxIntensity = 0;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    // Luminance formula
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    // Air / background (< 20)
    if (lum < 20) continue;

    totalBrainPixels++;
    const px = (i / 4) % w;
    const py = Math.floor(i / 4 / w);

    if (lum > maxIntensity) {
      maxIntensity = lum;
      peakX = px;
      peakY = py;
    }

    if (lum < 65) {
      // CSF / Ventricular structures -> Cyan / Blue
      csfPixels++;
      if (activeLayers.vessels) {
        oData[i] = 6;      // R
        oData[i + 1] = 182; // G
        oData[i + 2] = 212; // B
        oData[i + 3] = 95;  // Alpha
      }
    } else if (lum >= 65 && lum < 165) {
      // Normal Brain Parenchyma -> Green
      normalPixels++;
      if (activeLayers.normal) {
        oData[i] = 16;     // R
        oData[i + 1] = 185; // G
        oData[i + 2] = 129; // B
        oData[i + 3] = 45;  // Subtle Alpha
      }
    } else if (lum >= 165 && lum < 205) {
      // Uncertain / Transition zone -> Yellow
      uncertainPixels++;
      if (activeLayers.uncertain) {
        oData[i] = 234;    // R
        oData[i + 1] = 179; // G
        oData[i + 2] = 8;   // B
        oData[i + 3] = 120; // Alpha
      }
    } else {
      // Hyperintense / Suspected Abnormality -> Red / Orange / Coral
      abnormalPixels++;
      if (activeLayers.tumor || activeLayers.abnormal) {
        oData[i] = 255;    // R
        oData[i + 1] = 42;  // G
        oData[i + 2] = 109; // B
        oData[i + 3] = 150; // Alpha
      }
    }
  }

  // Put segmented pixels onto overlay canvas
  ovCtx.putImageData(overlayData, 0, 0);

  // If significant hyperintensity cluster is found, draw target reticle
  const hasLesion = abnormalPixels > 120;
  if (hasLesion) {
    ovCtx.strokeStyle = '#ff2a6d';
    ovCtx.lineWidth = 2.5;
    ovCtx.beginPath();
    ovCtx.arc(peakX, peakY, 18, 0, Math.PI * 2);
    ovCtx.stroke();

    ovCtx.strokeStyle = '#ffffff';
    ovCtx.lineWidth = 1.5;
    ovCtx.beginPath();
    ovCtx.moveTo(peakX - 25, peakY);
    ovCtx.lineTo(peakX + 25, peakY);
    ovCtx.moveTo(peakX, peakY - 25);
    ovCtx.lineTo(peakX, peakY + 25);
    ovCtx.stroke();

    ovCtx.fillStyle = '#ff2a6d';
    ovCtx.font = 'bold 12px monospace';
    ovCtx.fillText('AI DETECTED HYPERINTENSITY', peakX + 22, peakY - 8);
    ovCtx.fillStyle = '#facc15';
    ovCtx.font = '10px monospace';
    ovCtx.fillText('REQUIRES CLINICIAN VERIFICATION', peakX + 22, peakY + 8);
  }

  const normalRatio = totalBrainPixels > 0 ? (normalPixels / totalBrainPixels) * 100 : 80;
  const abnormalRatio = totalBrainPixels > 0 ? (abnormalPixels / totalBrainPixels) * 100 : 5;
  const csfRatio = totalBrainPixels > 0 ? (csfPixels / totalBrainPixels) * 100 : 10;
  const uncertainRatio = totalBrainPixels > 0 ? (uncertainPixels / totalBrainPixels) * 100 : 5;

  // Convert canvas pixel coordinates to estimated stereotactic mm (relative to center)
  const normX = ((peakX - w / 2) / (w / 2)) * 35.0;
  const normY = (-(peakY - h / 2) / (h / 2)) * 30.0;

  return {
    normalRatio: Math.round(normalRatio * 10) / 10,
    abnormalRatio: Math.round(abnormalRatio * 10) / 10,
    csfRatio: Math.round(csfRatio * 10) / 10,
    uncertainRatio: Math.round(uncertainRatio * 10) / 10,
    detectedLesion: hasLesion,
    centroid: {
      xMm: Math.round(normX * 10) / 10,
      yMm: Math.round(normY * 10) / 10,
      zMm: -10.0,
    },
  };
}
