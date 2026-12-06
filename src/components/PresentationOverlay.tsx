import React from 'react';
import { CameraPreset, ViewMode } from '../types';
import { Minimize2, RotateCcw, Box, Eye, Play, Pause, User } from 'lucide-react';

interface PresentationOverlayProps {
  onExit: () => void;
  hologramActive: boolean;
  onToggleHologram: () => void;
  viewMode: ViewMode;
  onToggleExploded: () => void;
  cameraPreset: CameraPreset;
  onSelectCameraPreset: (preset: CameraPreset) => void;
  autoRotate: boolean;
  onToggleAutoRotate: () => void;
}

export const PresentationOverlay: React.FC<PresentationOverlayProps> = ({
  onExit,
  hologramActive,
  onToggleHologram,
  viewMode,
  onToggleExploded,
  cameraPreset,
  onSelectCameraPreset,
  autoRotate,
  onToggleAutoRotate,
}) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-40 flex flex-col justify-between p-6 select-none">
      {/* Top Presentation Bar */}
      <div className="flex items-start justify-between pointer-events-auto">
        <div className="bg-slate-950/80 backdrop-blur-md p-4 rounded-xl border border-slate-800/80 shadow-2xl max-w-xl">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
            <h1 className="text-sm font-bold tracking-tight text-white uppercase">
              AI-ASSISTED HOLOGRAPHIC GUIDANCE SYSTEM
            </h1>
          </div>
          <p className="text-xs text-slate-300">
            Robot-Assisted Surgery | Interactive Engineering Prototype
          </p>
          <div className="flex items-center gap-2 mt-2 text-[11px] font-mono text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>SYSTEM STATUS: DEMONSTRATION MODE</span>
            <span>·</span>
            <span className="text-cyan-400">CAED PRESENTATION</span>
          </div>
        </div>

        {/* Exit Button */}
        <button
          onClick={onExit}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900/90 hover:bg-slate-800 text-slate-100 rounded-xl border border-slate-700 shadow-xl transition-all text-xs font-semibold"
        >
          <Minimize2 className="w-4 h-4 text-cyan-400" />
          <span>EXIT PRESENTATION MODE</span>
        </button>
      </div>

      {/* Bottom Floating Minimal Control Dock */}
      <div className="flex justify-center pointer-events-auto">
        <div className="bg-slate-950/85 backdrop-blur-md px-4 py-3 rounded-2xl border border-slate-800 shadow-2xl flex items-center gap-3">
          {/* Hologram Toggle */}
          <button
            onClick={onToggleHologram}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all ${
              hologramActive
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.6)]'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{hologramActive ? 'HOLOGRAM ON' : 'HOLOGRAM OFF'}</span>
          </button>

          {/* Exploded View Toggle */}
          <button
            onClick={onToggleExploded}
            className={`flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl transition-all ${
              viewMode === 'exploded'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'bg-slate-800 text-slate-300 hover:text-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>{viewMode === 'exploded' ? 'NORMAL VIEW' : 'EXPLODED VIEW'}</span>
          </button>

          <div className="h-6 w-px bg-slate-800 mx-1" />

          {/* Camera View Buttons */}
          <button
            onClick={() => onSelectCameraPreset('default')}
            className={`p-2 rounded-xl text-xs font-medium transition-colors ${
              cameraPreset === 'default' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
            title="Reset Camera"
          >
            <RotateCcw className="w-4 h-4 text-cyan-400" />
          </button>

          <button
            onClick={() => onSelectCameraPreset('front')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              cameraPreset === 'front' ? 'bg-slate-700 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Front
          </button>

          <button
            onClick={() => onSelectCameraPreset('side')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              cameraPreset === 'side' ? 'bg-slate-700 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Side
          </button>

          <button
            onClick={() => onSelectCameraPreset('top')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              cameraPreset === 'top' ? 'bg-slate-700 text-white font-semibold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Top
          </button>

          <button
            onClick={() => onSelectCameraPreset('console')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              cameraPreset === 'console'
                ? 'bg-cyan-600 text-white font-semibold'
                : 'text-cyan-400 hover:text-white'
            }`}
            title="Surgeon Console View"
          >
            <User className="w-3.5 h-3.5" />
            <span>Console</span>
          </button>

          <button
            onClick={onToggleAutoRotate}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              autoRotate ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' : 'text-slate-400 hover:text-white'
            }`}
            title="Auto Rotate 360"
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5 text-cyan-400" /> : <Play className="w-3.5 h-3.5" />}
            <span>Rotate</span>
          </button>
        </div>
      </div>
    </div>
  );
};
