export type ViewMode = 'normal' | 'exploded' | 'engineering';

export type CameraPreset = 'default' | 'front' | 'side' | 'top' | 'console' | 'mri';

export interface HologramLayers {
  anatomy: boolean;
  targetRegion: boolean;
  criticalStructures: boolean;
  riskZone: boolean;
  suggestedPathway: boolean;
  targetMarker?: boolean;
  referenceLines?: boolean;
}

export type ComponentId =
  | 'robotic-arm'
  | 'surgical-instrument'
  | 'holographic-display'
  | 'patient-table'
  | 'surgeon-console'
  | 'medical-camera'
  | 'ai-processing-unit'
  | 'mri-scanner'
  | 'mri-ai-module';

export interface ComponentInfo {
  id: ComponentId;
  name: string;
  tag: string;
  category: string;
  function: string;
  role: string;
  specs: {
    label: string;
    value: string;
  }[];
  caedNotes: string;
  keyFeatures: string[];
}

export interface WorkflowStep {
  id: number;
  title: string;
  phase: string;
  description: string;
  caedRole: string;
  inputs: string;
  outputs: string;
  status: 'automated' | 'ai-assisted' | 'surgeon-verified';
}

export type MriWorkflowStage = 1 | 2 | 3 | 4 | 5 | 6;

export type MriScanCase = 'caseA' | 'caseB' | 'caseC' | 'custom';

export type MriPlane = 'axial' | 'coronal' | 'sagittal';

export interface MriTissueClassification {
  normalTissueRatio: number; // percentage
  abnormalTissueRatio: number; // percentage
  csfVentriclesRatio: number; // percentage
  uncertainMarginRatio: number; // percentage
}

export interface MriTargetCoordinates {
  xMm: number; // stereotactic lateral (mm)
  yMm: number; // stereotactic vertical (mm)
  zMm: number; // stereotactic anteroposterior (mm)
  estimatedVolumeCm3: number;
  proximityToCorticospinalTractMm: number;
  midlineShiftMm: number;
}

export interface MriAnalysisResult {
  scanId: string;
  patientCase: MriScanCase;
  patientName: string;
  timestamp: string;
  scanStatus: 'idle' | 'scanning' | 'reconstructing' | 'ready';
  analysisStatus: 'pending' | 'processing' | 'segmented' | 'verified';
  workflowStage: MriWorkflowStage;
  scanProgress: number; // 0 - 100%
  activePlane: MriPlane;
  sliceIndex: number;
  totalSlices: number;
  tissueClassification: MriTissueClassification;
  targetCoordinates: MriTargetCoordinates;
  suspectedTumorDetected: boolean;
  clinicianReviewStatus: 'PENDING CLINICIAN VERIFICATION' | 'CLINICIAN VERIFIED' | 'REVISE BOUNDARIES';
  clinicianNotes: string;
  isCustomUpload: boolean;
  isSimulatedDemo: boolean;
}
