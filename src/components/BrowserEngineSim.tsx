import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SimNode } from '../types';
import { DOM_NODES_BY_STEP, CSSOM_NODES_BY_STEP } from '../data';
import { Eye, Layers, Settings, FileCode2, Palette, ShieldAlert } from 'lucide-react';

interface BrowserEngineSimProps {
  currentStep: number;
}

export default function BrowserEngineSim({ currentStep }: BrowserEngineSimProps) {
  const [hoveredNode, setHoveredNode] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dom' | 'cssom' | 'render' | 'layout'>('dom');

  // Automatically update tab matching the logical stream
  React.useEffect(() => {
    if (currentStep <= 3) {
      setActiveTab('dom');
    } else if (currentStep === 4) {
      setActiveTab('cssom');
    } else if (currentStep === 7) {
      setActiveTab('render');
    } else if (currentStep === 8) {
      setActiveTab('layout');
    }
  }, [currentStep]);

  const domNodes = DOM_NODES_BY_STEP[currentStep] || [];
  const cssomNodes = CSSOM_NODES_BY_STEP[currentStep] || [];

  // Recursive component to render Tree Nodes
  const renderTree = (nodes: SimNode[], depth = 0, isCssom = false): React.ReactNode => {
    return (
      <div className="flex flex-col space-y-1.5 pl-3 border-l border-neutral-800/80 my-1 first:mt-0 last:mb-0">
        {nodes.map((node) => {
          const isActive = node.status === 'active';
          const isPending = node.status === 'pending';
          const isInactive = node.status === 'inactive';
          
          let bgColor = 'bg-neutral-900 border-neutral-800 text-neutral-400';
          let ringColor = 'hover:ring-1 hover:ring-neutral-700';
          if (isActive) {
            bgColor = isCssom 
              ? 'bg-blue-950/40 border-blue-800/50 text-blue-200' 
              : 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200';
            ringColor = isCssom ? 'hover:ring-1 hover:ring-blue-500' : 'hover:ring-1 hover:ring-emerald-400';
          } else if (isPending) {
            bgColor = 'bg-yellow-950/20 border-yellow-800/40 text-yellow-200 animate-pulse';
            ringColor = 'hover:ring-1 hover:ring-yellow-400';
          } else if (isInactive) {
            bgColor = 'bg-neutral-950/40 border-neutral-900 text-neutral-600 line-through opacity-40';
          }

          return (
            <div key={node.id} className="relative">
              {/* Connector dot */}
              <div className="absolute -left-[15px] top-[14px] w-2 h-2 rounded-full bg-neutral-800 border border-neutral-700" />
              
              <div 
                className={`py-1.5 px-3 rounded-md border text-[11px] font-mono flex items-center justify-between transition-all duration-300 ${bgColor} ${ringColor} cursor-default`}
                onMouseEnter={() => setHoveredNode(node.id)}
                onMouseLeave={() => setHoveredNode(null)}
              >
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] uppercase tracking-wide opacity-50 px-1 py-0.2 bg-black/30 rounded text-[9px]">
                    {node.type}
                  </span>
                  <span className="font-semibold">{node.label}</span>
                </div>
                {node.id === hoveredNode && isActive && (
                  <motion.span 
                    initial={{ opacity: 0, scale: 0.9 }} 
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-[9px] text-neutral-400 bg-black/40 px-1.5 py-0.5 rounded"
                  >
                    {isCssom ? "CSS Rule" : "DOM Resource"}
                  </motion.span>
                )}
              </div>
              
              {node.children && node.children.length > 0 && (
                <div className="mt-1">
                  {renderTree(node.children, depth + 1, isCssom)}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  // Helper to compile dynamic Render tree logic (filtering node tags)
  const getRenderTreeNodes = (): SimNode[] => {
    // Only available at step 7+
    if (currentStep < 7) return [];
    return [
      {
        id: 'rendered-body',
        label: 'body',
        type: 'combined',
        status: 'active',
        children: [
          {
            id: 'rendered-card',
            label: 'div.card (Styles loaded: bg, padding)',
            type: 'combined',
            status: 'active',
            children: [
              { id: 'rendered-h1', label: 'h1.title (Emerald-400, 24px)', type: 'combined', status: 'active' },
              { id: 'rendered-p', label: 'p (Standard font, spacing)', type: 'combined', status: 'active' }
            ]
          },
          {
            id: 'rendered-badge',
            label: 'div.badge (Injected script Node)',
            type: 'combined',
            status: 'active'
          }
        ]
      }
    ];
  };

  const renderTreeNodes = getRenderTreeNodes();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-[480px]">
      
      {/* Simulation Tree views */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-lg">
        {/* Tab Headers */}
        <div className="bg-slate-950 p-1.5 border-b border-slate-850 flex items-center space-x-1">
          <button
            onClick={() => setActiveTab('dom')}
            className={`flex-1 py-1.5 px-3 text-[11px] font-mono font-medium rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'dom' 
                ? 'bg-slate-900 text-white border border-slate-800 shadow-md' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>DOM Tree</span>
          </button>
          
          <button
            onClick={() => setActiveTab('cssom')}
            className={`flex-1 py-1.5 px-3 text-[11px] font-mono font-medium rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              activeTab === 'cssom' 
                ? 'bg-slate-900 text-white border border-slate-800 shadow-md' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Palette className="w-3.5 h-3.5 text-blue-400" />
            <span>CSSOM Tree</span>
          </button>
          
          <button
            disabled={currentStep < 7}
            onClick={() => setActiveTab('render')}
            className={`flex-1 py-1.5 px-3 text-[11px] font-mono font-medium rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              currentStep < 7 
                ? 'opacity-40 cursor-not-allowed text-slate-600' 
                : activeTab === 'render'
                ? 'bg-slate-900 text-white border border-slate-800 shadow-md' 
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
            <span>Render Tree</span>
          </button>

          <button
            disabled={currentStep < 8}
            onClick={() => setActiveTab('layout')}
            className={`flex-1 py-1.5 px-3 text-[11px] font-mono font-medium rounded-lg transition-all flex items-center justify-center space-x-1.5 cursor-pointer ${
              currentStep < 8 
                ? 'opacity-40 cursor-not-allowed text-slate-600' 
                : activeTab === 'layout'
                ? 'bg-slate-900 text-white border border-slate-800 shadow-md' 
                : 'text-slate-400 hover:text-slate-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5 text-purple-400" />
            <span>Layout Coordinates</span>
          </button>
        </div>

        {/* Tree Render State Pane */}
        <div className="p-5 flex-1 bg-slate-950/40 overflow-y-auto select-none min-h-[300px]">
          <AnimatePresence mode="wait">
            {activeTab === 'dom' && (
              <motion.div
                key="dom-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 tracking-wider">DOCUMENT OBJECT MODEL (DOM)</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-900/30 text-emerald-400 border border-emerald-800/30">
                    Active Step: {currentStep} / 8
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-850/80 rounded-lg p-4 font-mono">
                  {domNodes.length > 0 ? (
                    renderTree(domNodes, 0, false)
                  ) : (
                    <div className="text-center py-10 text-slate-600 text-xs text-wrap leading-relaxed">
                      DOM elements waiting to load...
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'cssom' && (
              <motion.div
                key="cssom-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 tracking-wider">CSS OBJECT MODEL (CSSOM)</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-900/40 text-blue-400 border border-blue-800/30">
                    State: {currentStep >= 4 ? 'Ready' : 'Incomplete'}
                  </span>
                </div>
                <div className="bg-slate-950 border border-slate-850/80 rounded-lg p-4 font-mono">
                  {cssomNodes.length > 0 ? (
                    renderTree(cssomNodes, 0, true)
                  ) : (
                    <div className="text-center py-10 text-slate-600 text-xs leading-relaxed text-wrap">
                      <ShieldAlert className="w-5 h-5 mx-auto text-slate-650 mb-2" />
                      CSSOM is empty. No parsed rules loaded in RAM yet.
                    </div>
                  )}
                </div>
                {currentStep < 4 && (
                  <p className="text-[11px] font-mono text-slate-500 italic mt-2">
                    Note: JavaScript execution is pending because it cannot query styles safely until CSSOM finishes compiling.
                  </p>
                )}
              </motion.div>
            )}

            {activeTab === 'render' && (
              <motion.div
                key="render-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 tracking-wider">COMBINED RENDER TREE (DOM + CSSOM)</span>
                  <span className="text-[10px] text-emerald-400 font-mono">Steps 7-8 exclusive</span>
                </div>
                <div className="bg-slate-950 border border-slate-850/80 rounded-lg p-4 font-mono">
                  {renderTreeNodes.length > 0 ? (
                    renderTree(renderTreeNodes, 0, false)
                  ) : (
                    <div className="text-center py-10 text-slate-600 text-xs">
                      Render tree construction requires both DOM + CSSOM outputs.
                    </div>
                  )}
                </div>
                <div className="bg-slate-900/60 p-3 rounded border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-sans">
                  The browser traverses every single node in the DOM and maps styled characteristics. Notice how the <span className="font-mono text-slate-200">head</span> element was explicitly ignored in the Render Tree—it contains no visual paint parameters!
                </div>
              </motion.div>
            )}

            {activeTab === 'layout' && (
              <motion.div
                key="layout-tab"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 tracking-wider">BOX MODELS & COORDINATES LOG</span>
                  <span className="text-[10px] text-purple-400 font-mono">Step 8 Exclusive</span>
                </div>
                
                <div className="bg-slate-950 border border-slate-850/80 rounded-lg p-3 font-mono text-xs text-slate-300 space-y-2">
                  <div className="border-b border-slate-900 pb-1 text-slate-500 uppercase text-[10px]">Viewport layout details:</div>
                  <div className="flex justify-between">
                    <span>Layout Root (Body)</span>
                    <span className="text-emerald-400 font-semibold">Box [350px x 420px] x:0 y:0</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900/60 pt-2">
                    <span>Element: .card</span>
                    <span className="text-purple-400 font-semibold font-semibold">Box [302px x 210px] x:24 y:24</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900/60 pt-2 pl-3">
                    <span>∟ child: h1.title</span>
                    <span className="text-amber-400 font-semibold">Box [254px x 32px] x:48 y:48</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900/60 pt-2 pl-3">
                    <span>∟ child: p</span>
                    <span className="text-amber-400 font-semibold font-semibold">Box [254px x 64px] x:48 y:94</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-900/60 pt-2">
                    <span>Element: .badge</span>
                    <span className="text-purple-400 font-semibold">Box [120px x 24px] x:24 y:254</span>
                  </div>
                </div>

                <div className="bg-slate-900/60 border border-slate-800 p-3 rounded-lg text-[11px] text-slate-400 leading-relaxed font-sans">
                  The rendering pipeline calculates relative margins, sizes, parent bounds, and offsets relative to the viewport container window size. Any window resize trigger requests a subsequent layout reflow.
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Browser viewport simulation panel */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col shadow-lg">
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="flex space-x-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
            </span>
            <span className="text-xs font-mono font-medium text-slate-400 ml-1">BROWSER VIEWPORT</span>
          </div>
          <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800/80">
            350px x 420px
          </span>
        </div>

        {/* Viewport content area */}
        <div className="flex-1 bg-slate-950 p-6 flex flex-col justify-between relative overflow-hidden min-h-[300px]">
          {/* Subtle background overlay patterns */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e1e24_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />

          {/* Incremental visual progress matching steps */}
          
          {/* Steps 1-5: Script/CSS Loading, Blank Screen (HTML parses in RAM but lacks render indicators or wait signals) */}
          {currentStep < 4 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center select-none z-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-400 mb-3" />
              <p className="text-xs font-mono text-slate-400">Loading resources...</p>
              <p className="text-[10px] font-mono text-slate-600 mt-1 max-w-[200px]">
                {currentStep === 1 && "Stream loading index.html"}
                {currentStep === 2 && "Synthesizing style.css fetch"}
                {currentStep === 3 && "Parser blocked by script fetch"}
              </p>
            </div>
          )}

          {/* Step 4-5: CSSOM compiled but layout paint not yet triggered because script hasn't finished */}
          {(currentStep === 4 || currentStep === 5) && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center select-none z-10">
              <div className="w-8 h-8 rounded bg-indigo-900/30 border border-indigo-500 flex items-center justify-center text-indigo-400 mb-3 animate-pulse">
                JS
              </div>
              <p className="text-xs font-mono text-slate-300">CSSOM generated. Executing critical script before paint.</p>
              <p className="text-[10px] font-mono text-slate-500 mt-1">
                The layout engine yields painting tasks until initial loaded blocking scripts conclude.
              </p>
            </div>
          )}

          {/* Step 6-7: Resumes, ready to layout. Showing skeletal markup wireframe */}
          {currentStep >= 6 && (
            <div className="relative z-10 flex flex-col h-full justify-between">
              {/* Card Container */}
              <motion.div 
                layout
                className={`transition-all duration-500 ${
                  currentStep >= 8 
                    ? 'bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-inner' 
                    : 'border-2 border-dashed border-indigo-800/65 bg-indigo-500/5 rounded-none p-5'
                }`}
              >
                {/* Element Indicators during Layout stage selection */}
                {activeTab === 'layout' && currentStep === 8 && (
                  <div className="absolute top-2 right-2 text-[9px] font-mono text-purple-400 font-semibold bg-purple-950/40 px-1 py-0.2 rounded">
                    .card
                  </div>
                )}
                
                <h1 className={`transition-all duration-500 ${
                  currentStep >= 8 
                    ? 'text-lg font-bold text-indigo-400 tracking-tight' 
                    : 'text-lg font-mono font-normal text-indigo-650/70 border border-indigo-900 px-2 py-1'
                }`}>
                  CRP Visualizer
                </h1>
                
                <p className={`mt-2 transition-all duration-500 text-xs ${
                  currentStep >= 8 
                    ? 'text-slate-400 leading-relaxed' 
                    : 'text-slate-600 font-mono italic mt-4'
                }`}>
                  {currentStep >= 8 
                    ? "Understanding web browser render pipelines from initial byte chunk streams to painted physical pixel clusters."
                    : "Executing parsing of layout nodes..."}
                </p>
              </motion.div>

              {/* Dynamic Badge dynamically added by JS step */}
              {currentStep >= 6 && (
                <div className="mt-auto pt-4 flex">
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                    className={`transition-all duration-500 ${
                      currentStep >= 8 
                        ? 'bg-indigo-500/10 text-indigo-400 text-[10px] px-2.5 py-1 rounded-full border border-indigo-500/20 font-medium tracking-wide' 
                        : 'border border-dashed border-purple-500 bg-purple-500/10 text-purple-400 text-[10px] px-2 py-0.5'
                    }`}
                  >
                    Interactive Mode
                  </motion.div>
                </div>
              )}
            </div>
          )}

          {/* Paint/Grid Scanline Visual Overlay on Step 8 */}
          {currentStep === 8 && (
            <motion.div 
              initial={{ opacity: 0.8, scaleX: 1 }}
              animate={{ opacity: 0, scaleY: 1.1 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
              className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/10 to-transparent pointer-events-none z-20 border-b-2 border-indigo-400"
            />
          )}
        </div>

        {/* Diagnostic Monitor Console details */}
        <div className="bg-slate-950 border-t border-slate-850/80 p-3.5 font-mono text-[10px] text-slate-500 space-y-1 leading-relaxed">
          <div className="flex justify-between">
            <span>FOUC PROTECTION status:</span>
            <span className={`${currentStep >= 4 ? 'text-indigo-400' : 'text-slate-500'}`}>
              {currentStep >= 4 ? 'ACTIVE' : 'STANDBY'}
            </span>
          </div>
          <div className="flex justify-between">
            <span>PARSING PROGRESS:</span>
            <span className="text-slate-300">{(currentStep / 8 * 100).toFixed(0)}%</span>
          </div>
          <div className="flex justify-between">
            <span>FLIGHT LATENCY TIMER:</span>
            <span className="text-slate-400">+{currentStep * 75}ms</span>
          </div>
        </div>
      </div>
    </div>
  );
}
