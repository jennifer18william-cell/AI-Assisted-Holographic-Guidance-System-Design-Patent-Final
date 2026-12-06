import React from 'react';
import { ComponentId } from '../types';
import { COMPONENTS_DATA } from '../data/componentsData';
import { ChevronRight, X, Layers, Activity, Info, ShieldCheck } from 'lucide-react';

interface InfoPanelProps {
  selectedComponentId: ComponentId | null;
  onSelectComponent: (id: ComponentId | null) => void;
  hologramActive: boolean;
  onToggleHologram: () => void;
  onOpenMriAnalysis?: () => void;
}

export const InfoPanel: React.FC<InfoPanelProps> = ({
  selectedComponentId,
  onSelectComponent,
  hologramActive,
  onToggleHologram,
  onOpenMriAnalysis,
}) => {
  const selectedComponent = selectedComponentId ? COMPONENTS_DATA[selectedComponentId] : null;

  return (
    <aside className="w-80 md:w-96 bg-slate-950/80 backdrop-blur-md border-l border-slate-800/80 flex flex-col h-full overflow-hidden shrink-0 z-20">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Info className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
            {selectedComponent ? 'Assembly Inspection' : 'System Overview'}
          </h2>
        </div>
        {selectedComponent && (
          <button
            onClick={() => onSelectComponent(null)}
            className="p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded transition-colors"
            title="Deselect assembly"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-sm">
        {selectedComponent ? (
          /* Detailed Component View */
          <div className="space-y-4">
            <div>
              <div className="text-[11px] font-mono text-cyan-400 tracking-wider mb-1">
                {selectedComponent.tag}
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {selectedComponent.name}
              </h3>
              <div className="text-xs text-slate-400 mt-0.5">
                {selectedComponent.category}
              </div>
            </div>

            {/* Function Box */}
            <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800">
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                Primary Function
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                “{selectedComponent.function}”
              </p>
            </div>

            {/* Role in System */}
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                Role in System
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedComponent.role}
              </p>
            </div>

            {/* CAED Engineering Notes */}
            <div className="p-3 bg-cyan-950/20 rounded-lg border border-cyan-900/40">
              <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5" />
                CAED Mechanical & Kinematic Notes
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedComponent.caedNotes}
              </p>
            </div>

            {/* Engineering Specifications Table */}
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                Engineering Specifications
              </div>
              <div className="rounded-lg border border-slate-800 overflow-hidden divide-y divide-slate-800/80 bg-slate-900/40">
                {selectedComponent.specs.map((spec, i) => (
                  <div key={i} className="px-3 py-2 flex items-center justify-between text-xs">
                    <span className="text-slate-400">{spec.label}</span>
                    <span className="font-mono text-slate-200 text-right">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Key Features */}
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2">
                Kinematic & Safety Features
              </div>
              <ul className="space-y-1.5">
                {selectedComponent.keyFeatures.map((feat, i) => (
                  <li key={i} className="text-xs text-slate-300 flex items-start gap-2">
                    <span className="text-cyan-400 mt-0.5">•</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Direct MRI Module Action if inspecting MRI or AI components */}
            {(selectedComponent.id === 'mri-scanner' ||
              selectedComponent.id === 'mri-ai-module' ||
              selectedComponent.id === 'ai-processing-unit') &&
              onOpenMriAnalysis && (
                <button
                  onClick={onOpenMriAnalysis}
                  className="w-full py-2.5 px-3 bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold rounded-lg text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Activity className="w-4 h-4" />
                  <span>Launch MRI Image Analysis Module</span>
                </button>
              )}
          </div>
        ) : (
          /* Default System Overview */
          <div className="space-y-4">
            <div className="p-3.5 bg-slate-900/80 rounded-lg border border-slate-800/80">
              <div className="text-[11px] font-mono text-cyan-400 uppercase tracking-wider mb-1">
                Conceptual Project Overview
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">
                “An educational engineering prototype demonstrating AI-assisted holographic visualization for robot-assisted surgery.”
              </p>
            </div>

            {/* Medical Disclaimer Banner */}
            <div className="p-3 bg-amber-950/20 border border-amber-900/50 rounded-lg text-xs space-y-1">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold font-mono text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" />
                CLINICAL ENGINEERING NOTICE
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                AI provides visualization and suggestions; the surgeon remains exclusively responsible for verification and clinical decisions.
              </p>
            </div>

            {/* Interactive Component Directory */}
            <div>
              <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Select Component to Inspect</span>
                <span className="text-slate-500">{Object.keys(COMPONENTS_DATA).length} Subsystems</span>
              </div>
              <div className="space-y-1">
                {(Object.keys(COMPONENTS_DATA) as ComponentId[]).map((id) => {
                  const comp = COMPONENTS_DATA[id];
                  return (
                    <button
                      key={id}
                      onClick={() => onSelectComponent(id)}
                      className="w-full px-3 py-2 rounded bg-slate-900/50 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 text-left flex items-center justify-between group transition-colors"
                    >
                      <div className="truncate">
                        <div className="text-xs font-medium text-slate-200 group-hover:text-cyan-400 transition-colors truncate">
                          {comp.name}
                        </div>
                        <div className="text-[10px] font-mono text-slate-500">
                          {comp.tag}
                        </div>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400 shrink-0 ml-2" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Holographic Trigger */}
            <div className="p-3 bg-slate-900/40 rounded-lg border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  Holographic Guidance
                </span>
                <button
                  onClick={onToggleHologram}
                  className={`px-3 py-1 text-xs font-semibold rounded transition-colors ${
                    hologramActive
                      ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.5)]'
                      : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {hologramActive ? 'ACTIVE' : 'ACTIVATE'}
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                Toggles in-situ 3D anatomical organ mesh, risk zones, and suggested pathways over patient.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-slate-950 border-t border-slate-800/80 text-[10px] font-mono text-slate-500 flex items-center justify-between">
        <span>CAED MODEL: THREE.JS</span>
        <span>ACADEMIC PROTOTYPE</span>
      </div>
    </aside>
  );
};
