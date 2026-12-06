import React, { useRef } from 'react';
import { CameraPreset, ViewMode } from '../types';
import {
  RotateCcw,
  Compass,
  Box,
  Sliders,
  Play,
  Pause,
  Upload,
  Workflow,
  Sparkles,
  Eye,
  User,
  Activity,
} from 'lucide-react';

interface ControlBarProps {
  viewMode: ViewMode;
  onSetViewMode: (mode: ViewMode) => void;
  cameraPreset: CameraPreset;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
  hologramActive: boolean;
  onToggleHologram: () => void;
  onOpenWorkflow: () => void;
  onOpenAiAnalysis: () => void;
  onOpenMriAnalysis: () => void;
  onUploadCustomGltf: (file: File) => void;
  gltfStatusMessage: string;
  isScanningMri?: boolean;
}

export const ControlBar: React.FC<ControlBarProps> = ({
  viewMode,
  onSetViewMode,
  cameraPreset,
  onSelectCameraPreset,
  autoRotate,
  onToggleAutoRotate,
  hologramActive,
  onToggleHologram,
  onOpenWorkflow,
  onOpenAiAnalysis,
  onOpenMriAnalysis,
  onUploadCustomGltf,
  gltfStatusMessage,
  isScanningMri = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadCustomGltf(e.target.files[0]);
    }
  };

  return (
    <div className="bg-slate-950/90 backdrop-blur-md border-t border-slate-800/80 px-4 py-2.5 flex items-center justify-between gap-3 overflow-x-auto shrink-0 select-none z-20">
      {/* Group 1: View Modes (Normal, Exploded, Engineering) */}
      <div className="flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800/80 shrink-0">
        <button
          onClick={() => onSetViewMode('normal')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            viewMode === 'normal'
              ? 'bg-cyan-500 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          3D Normal
        </button>

        <button
          onClick={() => onSetViewMode(viewMode === 'exploded' ? 'normal' : 'exploded')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            viewMode === 'exploded'
              ? 'bg-cyan-500 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          <span>Exploded View</span>
        </button>

        <button
          onClick={() => onSetViewMode(viewMode === 'engineering' ? 'normal' : 'engineering')}
          className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
            viewMode === 'engineering'
              ? 'bg-cyan-500 text-slate-950 shadow-sm'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Engineering CAED</span>
        </button>
      </div>

      {/* Group 2: Camera View Presets */}
      <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800/80 shrink-0">
        <button
          onClick={() => onSelectCameraPreset('default')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            cameraPreset === 'default'
              ? 'bg-slate-700 text-white font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Reset to default camera position"
        >
          <RotateCcw className="w-3.5 h-3.5 inline mr-1 text-cyan-400" />
          Reset
        </button>

        <button
          onClick={() => onSelectCameraPreset('front')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            cameraPreset === 'front'
              ? 'bg-slate-700 text-white font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Front
        </button>

        <button
          onClick={() => onSelectCameraPreset('side')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            cameraPreset === 'side'
              ? 'bg-slate-700 text-white font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Side
        </button>

        <button
          onClick={() => onSelectCameraPreset('top')}
          className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            cameraPreset === 'top'
              ? 'bg-slate-700 text-white font-semibold'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Top
        </button>

        <button
          onClick={() => onSelectCameraPreset('console')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            cameraPreset === 'console'
              ? 'bg-cyan-600 text-white font-semibold shadow-sm'
              : 'text-cyan-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Zoom to remote Surgeon Master Console & Seated Operator"
        >
          <User className="w-3.5 h-3.5" />
          <span>Surgeon Console</span>
        </button>

        <button
          onClick={() => onSelectCameraPreset('mri')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            cameraPreset === 'mri'
              ? 'bg-cyan-600 text-white font-semibold shadow-sm'
              : 'text-cyan-400 hover:text-white hover:bg-slate-800'
          }`}
          title="Focus camera on 3.0T Intraoperative MRI Scanner & AI Module"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>MRI Scanner</span>
        </button>

        <button
          onClick={onToggleAutoRotate}
          className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
            autoRotate
              ? 'bg-cyan-950 text-cyan-300 border border-cyan-800/60'
              : 'text-slate-400 hover:text-white'
          }`}
          title="Toggle smooth 360 degree turntable rotation"
        >
          {autoRotate ? <Pause className="w-3 h-3 text-cyan-400" /> : <Play className="w-3 h-3 text-slate-400" />}
          <span>Auto Rotate</span>
        </button>
      </div>

      {/* Group 3: Primary Guidance & Analysis Triggers */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onOpenMriAnalysis}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-cyan-950 hover:bg-cyan-900 border border-cyan-700/80 rounded-lg transition-colors shadow-sm"
          title="Open AI-Assisted MRI Image Analysis & 6-Stage Scanner Workflow"
        >
          <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>MRI Analysis Module</span>
        </button>

        <button
          onClick={onToggleHologram}
          className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all ${
            hologramActive
              ? 'bg-cyan-500 text-slate-950 shadow-[0_0_14px_rgba(6,182,212,0.6)]'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{hologramActive ? 'Hologram ON' : 'Hologram OFF'}</span>
        </button>

        <button
          onClick={onOpenWorkflow}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
        >
          <Workflow className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Workflow</span>
        </button>

        <button
          onClick={onOpenAiAnalysis}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden md:inline">AI Concept</span>
        </button>

        {/* Load GLB Button */}
        <div>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".glb,.gltf"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 bg-slate-900/60 hover:bg-slate-800 border border-slate-800/80 rounded-lg transition-colors"
            title="Load your custom surgical_robot.glb model file directly"
          >
            <Upload className="w-3 h-3 text-cyan-400" />
            <span className="hidden lg:inline">Load GLB</span>
          </button>
        </div>
      </div>
    </div>
  );
};
