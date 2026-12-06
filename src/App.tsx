import React, { useState, useEffect } from 'react';
import { CameraPreset, ComponentId, HologramLayers, ViewMode } from './types';
import { SurgicalScene } from './components/SurgicalScene';
import { Header } from './components/Header';
import { InfoPanel } from './components/InfoPanel';
import { ControlBar } from './components/ControlBar';
import { HologramControls } from './components/HologramControls';
import { WorkflowModal } from './components/WorkflowModal';
import { AiAnalysisModal } from './components/AiAnalysisModal';
import { HelpModal } from './components/HelpModal';
import { PresentationOverlay } from './components/PresentationOverlay';
import { MriAnalysisDashboard } from './components/MriAnalysisDashboard';
import { Activity, CheckCircle2, Eye, ShieldAlert, Sparkles, X } from 'lucide-react';
import { ParsedNiftiVolume } from './utils/niftiParser';

export default function App() {
  // Primary application state
  const [viewMode, setViewMode] = useState<ViewMode>('normal');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('default');
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [hologramEnabled, setHologramEnabled] = useState<boolean>(true);
  const [activeProjection, setActiveProjection] = useState<'original' | 'mri'>('original');
  const [monitorMountEl, setMonitorMountEl] = useState<HTMLElement | null>(null);
  const [hologramLayers, setHologramLayers] = useState<HologramLayers>({
    anatomy: true,
    targetRegion: true,
    criticalStructures: true,
    riskZone: true,
    suggestedPathway: true,
    targetMarker: true,
    referenceLines: true,
  });
  const [selectedComponentId, setSelectedComponentId] = useState<ComponentId | null>(null);

  // Modals & Overlays
  const [showWorkflowModal, setShowWorkflowModal] = useState<boolean>(false);
  const [showAiAnalysisModal, setShowAiAnalysisModal] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [showMriDashboard, setShowMriDashboard] = useState<boolean>(false);
  const [presentationMode, setPresentationMode] = useState<boolean>(false);

  // 3D MRI Scanner Live Telemetry State
  const [isScanningMri, setIsScanningMri] = useState<boolean>(false);
  const [mriScanProgress, setMriScanProgress] = useState<number>(0);
  const [mriAlertBadge, setMriAlertBadge] = useState<string | null>(null);

  // Model loading state
  const [gltfLoaded, setGltfLoaded] = useState<boolean>(false);
  const [gltfStatusMessage, setGltfStatusMessage] = useState<string>('Initializing 3D Workspace...');
  const [customModelFile, setCustomModelFile] = useState<File | null>(null);

  // Startup notification experience
  const [showStartupBadge, setShowStartupBadge] = useState<boolean>(true);

  // Dynamic 3D Holographic Brain Tumor & Registration State
  const [activeSegmentationVolume, setActiveSegmentationVolume] = useState<ParsedNiftiVolume | null>(null);
  const [registeredTargetCoords, setRegisteredTargetCoords] = useState<{ xMm: number; yMm: number; zMm: number } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowStartupBadge(false);
    }, 6000);
    return () => clearTimeout(timer);
  }, []);

  const handleToggleLayer = (layer: keyof HologramLayers) => {
    setHologramLayers((prev) => ({
      ...prev,
      [layer]: !prev[layer],
    }));
  };

  const handleGltfLoadStatus = (loaded: boolean, message: string) => {
    setGltfLoaded(loaded);
    setGltfStatusMessage(message);
  };

  const handleUploadCustomGltf = (file: File) => {
    setCustomModelFile(file);
    setGltfStatusMessage(`Loading ${file.name}...`);
  };

  // Triggers real-time 3D MRI Scan Sequence with acoustic & optical telemetry pulses
  const handleTrigger3DScan = () => {
    setIsScanningMri(true);
    setMriScanProgress(0);
    setCameraPreset('mri');
    setMriAlertBadge('3.0T MRI SCAN IN PROGRESS // RF GRADIENTS ACTIVE');

    let current = 0;
    const interval = setInterval(() => {
      current += 4;
      if (current >= 100) {
        current = 100;
        setMriScanProgress(100);
        setIsScanningMri(false);
        setMriAlertBadge('3.0T RECONSTRUCTION COMPLETE // SLICES STREAMED TO AI MODULE');
        clearInterval(interval);
        setTimeout(() => setMriAlertBadge(null), 4000);
      } else {
        setMriScanProgress(current);
      }
    }, 280);
  };

  const handleToggleHologram = () => {
    setHologramEnabled((prev) => {
      const next = !prev;
      if (next) {
        // Switching Hologram ON always restores the original engineering interface
        setActiveProjection('original');
      }
      return next;
    });
  };

  const handleRemoveProjection = () => {
    setActiveProjection('original');
  };

  // Connects MRI analysis result to 3D cranial hologram & projects live MRI interface onto monitor
  const handleFocusHologramTarget = (coords: { xMm: number; yMm: number; zMm: number }) => {
    setRegisteredTargetCoords(coords);
    setHologramEnabled(true);
    setActiveProjection('mri');
    setHologramLayers((prev) => ({
      ...prev,
      targetRegion: true,
      targetMarker: true,
      referenceLines: true,
    }));
    setCameraPreset('default');
    setMriAlertBadge(
      `MRI PROJECTED & TARGET REGISTERED // X:${coords.xMm > 0 ? '+' : ''}${coords.xMm}mm Y:${coords.yMm > 0 ? '+' : ''}${coords.yMm}mm Z:${coords.zMm > 0 ? '+' : ''}${coords.zMm}mm`
    );
    setTimeout(() => setMriAlertBadge(null), 5000);
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-100 font-sans">
      {/* Top Navigation Bar */}
      <Header
        onOpenWorkflow={() => setShowWorkflowModal(true)}
        onOpenAiAnalysis={() => setShowAiAnalysisModal(true)}
        onOpenHelp={() => setShowHelpModal(true)}
        onOpenMriAnalysis={() => setShowMriDashboard(true)}
        onTogglePresentation={() => setPresentationMode(true)}
        presentationMode={presentationMode}
      />

      {/* Main Workspace (3D Viewport + Overlays + Side Info Panel) */}
      <div className="flex-1 flex min-h-0 relative">
        {/* Central 3D Canvas Container */}
        <div className="flex-1 relative h-full">
          <SurgicalScene
            viewMode={viewMode}
            cameraPreset={cameraPreset}
            onCameraPresetChange={setCameraPreset}
            autoRotate={autoRotate}
            hologramActive={hologramEnabled}
            activeProjection={activeProjection}
            onMonitorMountReady={setMonitorMountEl}
            hologramLayers={hologramLayers}
            selectedComponentId={selectedComponentId}
            onSelectComponent={setSelectedComponentId}
            onGltfLoadStatus={handleGltfLoadStatus}
            customModelFile={customModelFile}
            isScanningMri={isScanningMri}
            mriScanProgress={mriScanProgress}
            segmentedTumorVolume={activeSegmentationVolume}
            tumorCentroidCoords={registeredTargetCoords}
          />

          {/* Floating Holographic Guidance Controls (When not in presentation mode) */}
          {!presentationMode && (
            <div className="absolute top-4 right-4 z-20">
              <HologramControls
                active={hologramEnabled}
                onToggleActive={handleToggleHologram}
                activeProjection={activeProjection}
                onRemoveProjection={handleRemoveProjection}
                layers={hologramLayers}
                onToggleLayer={handleToggleLayer}
              />
            </div>
          )}

          {/* Regulatory Disclaimer Watermark */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex items-center gap-2 px-3.5 py-1 bg-slate-950/80 border border-amber-500/30 rounded-full text-[10px] font-mono text-amber-300/80 backdrop-blur-md">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>RESEARCH PROTOTYPE // NON-CLINICAL GUIDANCE // PATIENT REGISTRATION UNVALIDATED</span>
          </div>

          {/* Live MRI Telemetry HUD Banner (Top Left) */}
          {isScanningMri && (
            <div className="absolute top-4 left-4 z-20 flex items-center gap-3 p-3 bg-slate-950/90 backdrop-blur-md border border-cyan-500/80 rounded-xl shadow-2xl animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-500/60 text-cyan-400">
                <Activity className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                    3.0T INTRAOPERATIVE MRI SCAN ACTIVE
                  </span>
                  <span className="font-mono text-xs text-white font-bold">
                    {mriScanProgress}%
                  </span>
                </div>
                <div className="w-56 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1.5 border border-slate-700">
                  <div
                    className="bg-cyan-400 h-full transition-all duration-300 shadow-[0_0_8px_#38bdf8]"
                    style={{ width: `${mriScanProgress}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Dynamic Lesion Target / MRI Registration Badge */}
          {mriAlertBadge && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 px-4 py-2.5 bg-slate-900/95 backdrop-blur-md border border-cyan-500 rounded-xl shadow-2xl animate-in fade-in slide-in-from-top-3 duration-300 text-xs font-mono text-cyan-300">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>{mriAlertBadge}</span>
            </div>
          )}

          {/* Startup Readiness Toast Banner */}
          {showStartupBadge && !presentationMode && (
            <div className="absolute bottom-6 left-6 z-30 flex items-center gap-3 p-3.5 bg-slate-900/90 backdrop-blur-md border border-cyan-800/80 rounded-xl shadow-2xl animate-in fade-in slide-in-from-bottom-3 duration-500 max-w-md">
              <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-700/60 text-cyan-400">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  SYSTEM READY // MRI MODULE INTEGRATED
                </div>
                <div className="text-xs text-slate-200 font-medium">
                  AI-Assisted MRI Scanner & Surgical Guidance Suite
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Click the MRI Scanner assembly or launch the MRI Analysis Module to inspect.
                </div>
              </div>
              <button
                onClick={() => setShowStartupBadge(false)}
                className="ml-auto text-slate-400 hover:text-white p-1 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Right Inspection & Telemetry Panel (Hidden during presentation mode) */}
        {!presentationMode && (
          <InfoPanel
            selectedComponentId={selectedComponentId}
            onSelectComponent={setSelectedComponentId}
            hologramActive={hologramEnabled}
            onToggleHologram={handleToggleHologram}
            onOpenMriAnalysis={() => setShowMriDashboard(true)}
          />
        )}
      </div>

      {/* Bottom Control Dock (Hidden during presentation mode) */}
      {!presentationMode && (
        <ControlBar
          viewMode={viewMode}
          onSetViewMode={setViewMode}
          cameraPreset={cameraPreset}
          onSelectCameraPreset={setCameraPreset}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
          hologramActive={hologramEnabled}
          onToggleHologram={handleToggleHologram}
          onOpenWorkflow={() => setShowWorkflowModal(true)}
          onOpenAiAnalysis={() => setShowAiAnalysisModal(true)}
          onOpenMriAnalysis={() => setShowMriDashboard(true)}
          onUploadCustomGltf={handleUploadCustomGltf}
          gltfStatusMessage={gltfStatusMessage}
          isScanningMri={isScanningMri}
        />
      )}

      {/* Presentation Mode Fullscreen Overlay */}
      {presentationMode && (
        <PresentationOverlay
          onExit={() => setPresentationMode(false)}
          hologramActive={hologramEnabled}
          onToggleHologram={handleToggleHologram}
          viewMode={viewMode}
          onToggleExploded={() => setViewMode(viewMode === 'exploded' ? 'normal' : 'exploded')}
          cameraPreset={cameraPreset}
          onSelectCameraPreset={setCameraPreset}
          autoRotate={autoRotate}
          onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
        />
      )}

      {/* Modals */}
      <MriAnalysisDashboard
        isOpen={showMriDashboard}
        onClose={() => setShowMriDashboard(false)}
        onFocusHologramTarget={handleFocusHologramTarget}
        hologramActive={hologramEnabled}
        onToggleHologram={handleToggleHologram}
        activeProjection={activeProjection}
        onRemoveProjection={handleRemoveProjection}
        hologramMountEl={monitorMountEl}
        isScanning3D={isScanningMri}
        onTrigger3DScan={handleTrigger3DScan}
        onActiveSegmentationChange={setActiveSegmentationVolume}
      />

      <WorkflowModal
        isOpen={showWorkflowModal}
        onClose={() => setShowWorkflowModal(false)}
      />

      <AiAnalysisModal
        isOpen={showAiAnalysisModal}
        onClose={() => setShowAiAnalysisModal(false)}
      />

      <HelpModal
        isOpen={showHelpModal}
        onClose={() => setShowHelpModal(false)}
      />
    </div>
  );
}
