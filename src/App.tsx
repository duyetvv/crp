import React, { useState } from 'react';
import { STEPS } from './data';
import EducationalPanel from './components/EducationalPanel';
import CodeViewer from './components/CodeViewer';
import NetworkSim from './components/NetworkSim';
import BrowserEngineSim from './components/BrowserEngineSim';
import { Layout, Cpu, RefreshCw, Network, HelpCircle, BookOpen } from 'lucide-react';

export default function App() {
  const [stepIndex, setStepIndex] = useState(0);

  const currentStep = STEPS[stepIndex];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500/20 selection:text-indigo-300">
      
      {/* Premium Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-50 px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-l-4 border-indigo-500 pl-6">
          <div>
            <div className="flex items-center space-x-2">
              <span className="bg-indigo-500/10 text-indigo-400 text-[10px] tracking-widest font-mono font-bold px-2 py-0.5 rounded border border-indigo-500/20">
                BROWSER INTERNALS DEEP DIVE
              </span>
            </div>
            <h1 className="text-xl md:text-3xl font-bold tracking-tight text-white mt-1 bg-gradient-to-r from-white via-slate-100 to-slate-400">
              Critical Rendering Path
            </h1>
            <p className="text-xs md:text-sm text-slate-400 font-sans mt-0.5 max-w-xl">
              The sequence of steps the browser takes to convert HTML, CSS, and JavaScript into pixels on the screen.
            </p>
          </div>

          {/* Real-time Ticker Meta Info */}
          <div className="flex items-center space-x-4 ml-auto md:ml-0">
            <div className="hidden sm:flex items-center space-x-4 text-xs font-mono border-l border-slate-800 pl-4">
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wide">Avg Latency</span>
                <span className="text-indigo-400 font-medium font-semibold">14.2ms</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wide">Critical Resources</span>
                <span className="text-blue-400 font-medium font-semibold">3 files</span>
              </div>
              <div>
                <span className="text-slate-500 block text-[9px] uppercase tracking-wide">CRP Score</span>
                <span className="text-emerald-400 font-medium font-semibold">Excellent</span>
              </div>
            </div>
            
            <button 
              onClick={() => setStepIndex(0)}
              className="p-2 hover:bg-slate-900 border border-slate-800 hover:text-white rounded-lg transition text-slate-400 flex items-center space-x-1.5 text-xs font-mono font-medium"
              title="Restart Tutorial"
            >
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden xs:inline">Restart</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Grid Layout Container */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Horizontal Pipeline Steps Overview Breadcrumbs */}
        <div className="bg-slate-900/40 border border-slate-800/80 p-3.5 rounded-xl flex items-center overflow-x-auto scrollbar-none gap-2 select-none shadow-md">
          {STEPS.map((step, idx) => {
            const isActive = idx === stepIndex;
            const isCompleted = idx < stepIndex;
            
            let bulletColor = 'bg-slate-800 text-slate-500 border-slate-700/50';
            if (isActive) {
              bulletColor = 'bg-indigo-600 text-white border-indigo-500 font-bold shadow-lg shadow-indigo-500/20';
            } else if (isCompleted) {
              bulletColor = 'bg-emerald-900/30 text-emerald-400 border-emerald-800/40';
            }

            return (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => setStepIndex(idx)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border transition-all shrink-0 text-left cursor-pointer ${
                    isActive 
                      ? 'bg-slate-900 border-slate-800 ring-1 ring-indigo-500/30 shadow-md' 
                      : 'border-transparent hover:bg-slate-900/40'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono border ${bulletColor}`}>
                    {idx + 1}
                  </span>
                  <div className="text-[11px] font-mono">
                    <span className={`block font-medium ${isActive ? 'text-white' : isCompleted ? 'text-slate-400' : 'text-slate-500'}`}>
                      {step.title.split('. ')[1]}
                    </span>
                  </div>
                </button>
                {idx < STEPS.length - 1 && (
                  <span className="text-slate-800 text-xs select-none">→</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* 12-Column Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
          
          {/* Column A: Educational panel + Network Sim (Adapts width nicely) */}
          <div className="xl:col-span-5 flex flex-col gap-6 md:h-full">
            <EducationalPanel 
              steps={STEPS}
              currentStepIndex={stepIndex}
              onSetStepIndex={setStepIndex}
            />
            
            <NetworkSim 
              currentStep={currentStep.id}
            />
          </div>

          {/* Column B: Live Parser Highlights & Browser Engine Tree representation */}
          <div className="xl:col-span-7 flex flex-col gap-6">
            
            {/* Split row for Parser Code view & explanation */}
            <div className="flex flex-col gap-6">
              <CodeViewer 
                code={currentStep.codeSnippet}
                highlightLines={currentStep.highlightLines}
                title={currentStep.id === 4 ? "style.css stylesheet payload" : currentStep.id === 5 ? "app.js script execution context" : "HTML source parser context"}
              />
              
              <BrowserEngineSim 
                currentStep={currentStep.id}
              />
            </div>

          </div>

        </div>

      </main>

      {/* Footer educational references */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 mt-12 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center pt-2">
          <div className="flex items-start gap-3 text-left">
            <div className="w-2 h-2 rounded-full bg-amber-500 mt-2 shrink-0"></div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Optimization Tip</div>
              <p className="text-xs text-slate-400 font-sans">Use <span className="text-indigo-400 font-mono font-medium">async</span> or <span className="text-indigo-400 font-mono font-medium">defer</span> on scripts to prevent parsing pauses.</p>
            </div>
          </div>

          <div className="flex items-start gap-3 border-y md:border-y-0 md:border-x border-slate-800 py-4 md:py-0 md:px-6 text-left">
            <div className="w-2 h-2 rounded-full bg-indigo-500 mt-2 shrink-0"></div>
            <div>
              <div className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Metric Focus</div>
              <p className="text-xs text-slate-400 font-sans">Reducing CRP steps directly improves <span className="text-indigo-400">First Contentful Paint</span> (FCP).</p>
            </div>
          </div>

          <div className="flex justify-end pr-2 md:pr-0">
            <div className="px-4 py-2 bg-white/5 rounded text-[10px] text-slate-500 font-mono tracking-tighter uppercase border border-slate-800/40">
              CRP_SEQUENCE_MAP // 2026.v1
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
