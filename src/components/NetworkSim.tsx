import React from 'react';
import { motion } from 'motion/react';
import { FileCode, FileText, Cpu, AlertTriangle, CheckCircle, Network, Download } from 'lucide-react';

interface NetworkSimProps {
  currentStep: number;
}

export default function NetworkSim({ currentStep }: NetworkSimProps) {
  // Define items with sizes and progress per step
  const getResourceStatus = (resource: 'html' | 'css' | 'js') => {
    switch (resource) {
      case 'html':
        return { status: 'Parsing...', progress: 100, size: '4.2 KB', color: 'text-amber-500' };
      case 'css':
        if (currentStep === 1) return { status: 'Not found yet', progress: 0, size: '2.8 KB', color: 'text-gray-400' };
        if (currentStep === 2 || currentStep === 3) return { status: 'Downloading...', progress: 45, size: '2.8 KB', color: 'text-blue-500 animate-pulse' };
        return { status: 'Completed', progress: 100, size: '2.8 KB', color: 'text-emerald-500' };
      case 'js':
        if (currentStep < 3) return { status: 'Not found yet', progress: 0, size: '1.5 KB', color: 'text-gray-400' };
        if (currentStep === 3 || currentStep === 4) return { status: 'Downloading...', progress: 30, size: '1.5 KB', color: 'text-purple-500 animate-pulse' };
        return { status: 'Completed', progress: 100, size: '1.5 KB', color: 'text-emerald-500' };
    }
  };

  const html = getResourceStatus('html');
  const css = getResourceStatus('css');
  const js = getResourceStatus('js');

  // Simulated browser activities log based on step
  const getNetworkLogs = () => {
    const logs: string[] = ['[0.00s] GET /index.html (Status: 200, Initiative: Navigation)'];
    if (currentStep >= 2) {
      logs.push('[0.08s] Parser found <link rel="stylesheet">');
      logs.push('[0.09s] GET /style.css (Initiator: HTML Parser, Status: 101/Pending)');
    }
    if (currentStep >= 3) {
      logs.push('[0.14s] Parser found <script src="app.js">');
      logs.push('[0.15s] GET /app.js (Initiator: HTML Parser, Status: 101/Pending)');
      logs.push('[0.16s] !!! HTML Parser PAUSED. Execution pipeline blocked by Script tag.');
    }
    if (currentStep >= 4) {
      logs.push('[0.28s] GET /style.css completed. Loaded 2.8 KB');
      logs.push('[0.29s] CSSOM Construction initiated.');
    }
    if (currentStep >= 5) {
      logs.push('[0.32s] GET /app.js completed. Loaded 1.5 KB');
      logs.push('[0.33s] CSSOM ready. Script execution triggered on app.js.');
    }
    if (currentStep >= 6) {
      logs.push('[0.41s] app.js completed execution successfully.');
      logs.push('[0.42s] Resuming HTML Parser to consume rest of the document.');
    }
    if (currentStep >= 7) {
      logs.push('[0.50s] DOM Tree constructed completely.');
      logs.push('[0.52s] Layout Tree / Render Tree compilation successful.');
    }
    if (currentStep >= 8) {
      logs.push('[0.58s] Reflow/Layout calculated. Bounding offsets generated.');
      logs.push('[0.61s] Paint rasterizers triggered. Composite layout pushed to GPU.');
      logs.push('[0.62s] Frame load event fired: Page rendered.');
    }
    return logs;
  };

  const logs = getNetworkLogs();

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
      {/* DevTools Header */}
      <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Network className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-mono font-medium text-slate-300">NETWORK CONTROLLER</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          <span className="text-[10px] font-mono text-indigo-400 font-semibold tracking-wider">LIVE VIEW</span>
        </div>
      </div>

      {/* Grid of Files */}
      <div className="p-4 space-y-3.5 flex-1">
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest font-mono">Resource Queue</h3>
        
        <div className="space-y-3">
          {/* HTML Block */}
          <div className="bg-slate-950/60 p-3 border border-slate-800/80 rounded-lg flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <FileCode className="w-4 h-4 text-indigo-400" />
                <span className="text-xs font-mono font-medium text-slate-200">index.html</span>
              </div>
              <div className="flex items-center space-x-2 text-[11px]">
                <span className="text-slate-500">{html.size}</span>
                <span className={`font-semibold font-mono ${html.color}`}>{html.status}</span>
              </div>
            </div>
            <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <motion.div 
                className="bg-amber-500 h-1.5 rounded-full" 
                initial={{ width: '0%' }}
                animate={{ width: `${html.progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* CSS Block */}
          <div className={`p-3 border rounded-lg flex flex-col gap-2 transition-all duration-300 ${
            currentStep >= 2 ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-950/20 border-slate-900 text-slate-600'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <FileText className={`w-4 h-4 ${currentStep >= 2 ? 'text-blue-500' : 'text-slate-600'}`} />
                <span className={`text-xs font-mono font-medium ${currentStep >= 2 ? 'text-slate-200' : 'text-slate-603'}`}>style.css</span>
              </div>
              <div className="flex items-center space-x-2 text-[11px]">
                {currentStep >= 2 && <span className="text-slate-500">{css?.size}</span>}
                <span className={`font-semibold font-mono ${css?.color}`}>{css?.status}</span>
              </div>
            </div>
            {currentStep >= 2 && (
              <div className="w-full bg-slate-850 rounded-full h-1.5 overflow-hidden">
                <motion.div 
                  className="bg-blue-500 h-1.5 rounded-full" 
                  initial={{ width: '0%' }}
                  animate={{ width: `${css?.progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </div>

          {/* JS Block */}
          <div className={`p-3 border rounded-lg flex flex-col gap-2 transition-all duration-300 ${
            currentStep >= 3 ? 'bg-slate-950/60 border-slate-800/80' : 'bg-slate-950/20 border-slate-900 text-slate-600'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <Cpu className={`w-4 h-4 ${currentStep >= 3 ? 'text-purple-500' : 'text-slate-600'}`} />
                <span className={`text-xs font-mono font-medium ${currentStep >= 3 ? 'text-slate-200' : 'text-slate-603'}`}>app.js</span>
              </div>
              <div className="flex items-center space-x-2 text-[11px]">
                {currentStep >= 3 && <span className="text-slate-500">{js?.size}</span>}
                <span className={`font-semibold font-mono ${js?.color}`}>{js?.status}</span>
              </div>
            </div>
            {currentStep >= 3 && (
              <div className="w-full bg-slate-850 rounded-full h-1.5 overflow-hidden">
                <motion.div 
                  className="bg-purple-500 h-1.5 rounded-full" 
                  initial={{ width: '0%' }}
                  animate={{ width: `${js?.progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Network Warnings & Helpers */}
        {currentStep === 3 && (
          <motion.div 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-2.5 bg-red-950/40 border border-red-900/50 rounded-lg flex items-start gap-2 text-xs text-red-200 bg-slate-950/50"
          >
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-400">HTML Parsing Suspended!</p>
              <p className="text-[11px] text-slate-350 leading-relaxed">
                Standard scripts block parser thread. The browser rejects layout calculations till completed.
              </p>
            </div>
          </motion.div>
        )}

        {currentStep >= 5 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-2.5 bg-indigo-950/30 border border-indigo-900/40 rounded-lg flex items-start gap-2 text-xs text-indigo-200 bg-slate-950/50"
          >
            <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-indigo-300">Blocking Steps Handled</p>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Both style.css and app.js have resolved. Script execution completes successfully.
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Network Logs Terminal console */}
      <div className="bg-slate-950 border-t border-slate-850/80 flex flex-col h-44 overflow-hidden">
        <div className="bg-slate-900/60 px-3.5 py-1.5 border-b border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>CONSOLE NETWORK ACTIVITY TICKER</span>
          <span className="text-slate-500">{logs.length} logs active</span>
        </div>
        <div className="p-3 font-mono text-[11px] overflow-y-auto space-y-1 flex-1 scrollbar-thin scrollbar-thumb-slate-800 select-all">
          {logs.map((log, index) => {
            const isAlert = log.includes('!!!') || log.includes('Block');
            const isSuccess = log.includes('completed') || log.includes('constructed') || log.includes('Painted');
            const isEvent = log.includes('found');
            let logColor = 'text-slate-400';
            if (isAlert) logColor = 'text-red-450 font-semibold bg-red-950/20 px-1 py-0.5 rounded';
            else if (isSuccess) logColor = 'text-emerald-400';
            else if (isEvent) logColor = 'text-indigo-400';

            return (
              <div key={index} className={`${logColor} py-0.5 break-all`}>
                {log}
              </div>
            );
          })}
          <div className="w-full h-1 text-center font-bold text-slate-700 animate-pulse">■</div>
        </div>
      </div>
    </div>
  );
}
