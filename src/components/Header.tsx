import React from 'react';
import { Maximize2, Cpu, Sparkles, BookOpen } from 'lucide-react';

interface HeaderProps {
  onOpenWorkflow: () => void;
  onOpenAiAnalysis: () => void;
  onOpenHelp: () => void;
  onOpenMriAnalysis: () => void;
  onTogglePresentation: () => void;
  presentationMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenWorkflow,
  onOpenAiAnalysis,
  onOpenHelp,
  onOpenMriAnalysis,
  onTogglePresentation,
  presentationMode,
}) => {
  if (presentationMode) return null;

  return (
    <header className="h-16 px-6 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between shrink-0 z-30 select-none">
      {/* Zone 1: Brand title & Subtitle */}
      <div className="flex flex-col">
        <div className="flex items-center gap-3">
          <span className="text-base font-bold tracking-tight text-white flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#38bdf8]" />
            AI-ASSISTED HOLOGRAPHIC GUIDANCE SYSTEM
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline" aria-hidden="true">·</span>
          <span className="text-xs font-mono text-cyan-400/90 hidden md:inline">
            CAED ENGINEERING PROTOTYPE
          </span>
        </div>
        <span className="text-xs text-slate-400 tracking-wide">
          Robot-Assisted Surgery | Interactive Engineering Prototype
        </span>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden lg:flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800">
        <button
          onClick={onOpenMriAnalysis}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:text-white bg-cyan-950/60 hover:bg-cyan-900/70 border border-cyan-800/60 rounded-md transition-colors"
        >
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <span>MRI Analysis & Workflow</span>
        </button>

        <button
          onClick={onOpenWorkflow}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-md transition-colors"
        >
          <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
          <span>System Workflow</span>
        </button>

        <button
          onClick={onOpenAiAnalysis}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-md transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>AI Concept</span>
        </button>

        <button
          onClick={onOpenHelp}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-md transition-colors"
        >
          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
          <span>Controls & GLB Info</span>
        </button>
      </nav>

      {/* Zone 3: Status indicator & Presentation action */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-slate-400">STATUS:</span>
          <span className="text-emerald-400 font-semibold tracking-wide">DEMONSTRATION MODE</span>
        </div>

        <button
          onClick={onTogglePresentation}
          className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-slate-100 bg-cyan-950 hover:bg-cyan-900 border border-cyan-800/60 rounded-md transition-colors shadow-sm"
          title="Full Screen Presentation Mode for Judges"
        >
          <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
          <span className="hidden sm:inline">Presentation Mode</span>
        </button>
      </div>
    </header>
  );
};
