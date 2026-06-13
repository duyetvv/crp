import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { StepInfo } from '../types';
import { 
  Play, Pause, ArrowLeft, ArrowRight, RotateCcw, 
  HelpCircle, ChevronRight, Zap, Lightbulb 
} from 'lucide-react';

interface EducationalPanelProps {
  steps: StepInfo[];
  currentStepIndex: number;
  onSetStepIndex: (index: number) => void;
}

export default function EducationalPanel({ 
  steps, 
  currentStepIndex, 
  onSetStepIndex 
}: EducationalPanelProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(3000); // ms

  const currentStep = steps[currentStepIndex];

  // Autoplay effect
  useEffect(() => {
    let intervalId: any = null;
    if (isPlaying) {
      intervalId = setInterval(() => {
        if (currentStepIndex < steps.length - 1) {
          onSetStepIndex(currentStepIndex + 1);
        } else {
          onSetStepIndex(0); // Loop back
        }
      }, playSpeed);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPlaying, currentStepIndex, playSpeed, steps.length, onSetStepIndex]);

  const handleNext = () => {
    if (currentStepIndex < steps.length - 1) {
      onSetStepIndex(currentStepIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      onSetStepIndex(currentStepIndex - 1);
    }
  };

  const handleReset = () => {
    onSetStepIndex(0);
    setIsPlaying(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
      
      {/* Control Banner */}
      <div className="bg-slate-950 p-4 border-b border-slate-850/80 flex flex-wrap items-center justify-between gap-4">
        {/* Step indicators */}
        <div className="flex items-center space-x-1.5 font-mono">
          <span className="text-xs text-slate-500 font-bold uppercase">StageMap</span>
          <div className="flex items-center space-x-1">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => onSetStepIndex(idx)}
                className={`w-6 h-6 rounded-full text-[10px] flex items-center justify-center font-bold transition-all cursor-pointer ${
                  idx === currentStepIndex 
                    ? 'bg-indigo-600 text-white scale-110 ring-2 ring-indigo-500/30 shadow-lg font-semibold' 
                    : idx < currentStepIndex
                    ? 'bg-slate-800 text-indigo-400 hover:bg-slate-700'
                    : 'bg-slate-950 text-slate-600 hover:bg-slate-900 border border-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            className="p-1.5 bg-slate-950 hover:bg-slate-850 disabled:opacity-40 rounded text-slate-300 font-medium text-xs transition border border-slate-805 flex items-center cursor-pointer"
            title="Before"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold font-mono transition flex items-center space-x-1.5 cursor-pointer ${
              isPlaying 
                ? 'bg-red-500 hover:bg-red-650 text-white' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
            }`}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isPlaying ? 'PAUSE' : 'PLAY SIM'}</span>
          </button>

          <button
            onClick={handleNext}
            disabled={currentStepIndex === steps.length - 1}
            className="p-1.5 bg-slate-950 hover:bg-slate-850 disabled:opacity-40 rounded text-slate-300 font-medium text-xs transition border border-slate-805 flex items-center cursor-pointer"
            title="Next"
          >
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={handleReset}
            className="p-1.5 bg-slate-950 hover:bg-slate-850 rounded text-slate-400 border border-slate-805 transition cursor-pointer"
            title="Reset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Educational Detail Content */}
      <div className="p-5 flex-1 overflow-y-auto space-y-5">
        
        {/* Title Block */}
        <div>
          <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
            Step {currentStepIndex + 1} of {steps.length}
          </span>
          <h2 className="text-xl font-bold text-white tracking-tight mt-2.5 font-sans">
            {currentStep.title}
          </h2>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed font-sans font-medium text-indigo-100/80">
            {currentStep.shortDesc}
          </p>
        </div>

        {/* Deep theory block */}
        <div className="bg-slate-950/40 p-4 border border-slate-850/60 rounded-lg">
          <p className="text-xs text-slate-400 leading-relaxed font-sans">
            {currentStep.detailedExplanation}
          </p>
        </div>

        {/* Dynamic Speed controls if playing */}
        {isPlaying && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex items-center justify-between text-[11px] font-mono border border-slate-800 bg-slate-950 p-2.5 rounded-lg"
          >
            <span className="text-slate-500">SIMULATION INTERVAL SPEED:</span>
            <div className="flex space-x-1.5">
              {[2000, 3000, 5000].map((speed) => (
                <button
                  key={speed}
                  onClick={() => setPlaySpeed(speed)}
                  className={`px-2 py-0.5 rounded transition ${
                    playSpeed === speed 
                      ? 'bg-slate-800 text-indigo-400 border border-slate-700' 
                      : 'text-slate-950 text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {speed / 1000}s
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Split Performance and Best Practice Panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Performance Bottlenecks */}
          <div className="bg-amber-950/25 border border-amber-900/30 p-4 rounded-xl flex flex-col h-full bg-slate-950/50">
            <div className="flex items-center space-x-2 text-xs font-semibold text-amber-400 uppercase tracking-widest font-mono mb-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Pipeline Bottleneck</span>
            </div>
            <p className="text-[11.5px] text-slate-300 leading-relaxed font-sans flex-1">
              {currentStep.performanceImpact}
            </p>
          </div>

          {/* Dev Best Practice Solutions */}
          <div className="bg-indigo-950/20 border border-indigo-900/30 p-4 rounded-xl flex flex-col h-full bg-slate-950/50">
            <div className="flex items-center space-x-2 text-xs font-semibold text-indigo-400 uppercase tracking-widest font-mono mb-2">
              <Lightbulb className="w-4 h-4 text-indigo-400" />
              <span>Best-Practice Tip</span>
            </div>
            <p className="text-[11.5px] text-slate-300 leading-relaxed font-sans flex-1">
              {currentStep.bestPractice}
            </p>
          </div>

        </div>

      </div>

      {/* Ticker / Current status display */}
      <div className="bg-slate-950 px-4 py-2 border-t border-slate-850/80 flex items-center justify-between text-[11px] font-mono">
        <span className="text-slate-500">ENGINE EVENT:</span>
        <span className="text-indigo-400 truncate max-w-[250px] font-semibold">{currentStep.statusText}</span>
      </div>

    </div>
  );
}
