import React from 'react';
import { Terminal, Copy } from 'lucide-react';

interface CodeViewerProps {
  code: string;
  highlightLines: number[];
  title: string;
}

export default function CodeViewer({ code, highlightLines, title }: CodeViewerProps) {
  const lineArray = code.split('\n');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
      <div className="bg-slate-950 px-4 py-2.5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-mono font-medium text-slate-300">{title}</span>
        </div>
        <button 
          onClick={() => navigator.clipboard.writeText(code)}
          className="p-1.5 hover:bg-slate-800 text-slate-500 hover:text-slate-300 rounded transition cursor-pointer"
          title="Copy to clipboard"
        >
          <Copy className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="p-4 font-mono text-xs overflow-auto flex-1 bg-slate-950/20 select-all leading-relaxed whitespace-pre scrollbar-thin scrollbar-thumb-slate-800">
        <div className="space-y-0.5">
          {lineArray.map((line, index) => {
            const lineNum = index + 1;
            const isHighlighted = highlightLines.includes(lineNum);
            
            return (
              <div 
                key={index} 
                className={`flex items-start -mx-4 px-4 py-0.5 ${
                  isHighlighted 
                    ? 'bg-indigo-500/10 border-l-2 border-indigo-500 text-slate-100' 
                    : 'text-slate-400'
                }`}
              >
                <span className="w-8 shrink-0 text-right pr-4 text-slate-600 select-none text-[10px] font-medium pt-0.5">
                  {lineNum}
                </span>
                <span className="text-wrap break-all">{line || ' '}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
