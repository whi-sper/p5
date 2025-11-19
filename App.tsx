
import React, { useState, useEffect } from 'react';
import Visualizer from './components/Visualizer';
import PoemCard from './components/PoemCard';
import AudioControl from './components/AudioControl';
import { ViewMode } from './types';

const App: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>(ViewMode.READING);
  const [showControls, setShowControls] = useState(true);

  // Auto-hide controls after inactivity
  useEffect(() => {
    let timeout: number;
    const resetTimer = () => {
      setShowControls(true);
      clearTimeout(timeout);
      timeout = window.setTimeout(() => {
        if (viewMode === ViewMode.IMMERSIVE) {
          setShowControls(false);
        }
      }, 3000);
    };

    window.addEventListener('mousemove', resetTimer);
    window.addEventListener('click', resetTimer);
    return () => {
      window.removeEventListener('mousemove', resetTimer);
      window.removeEventListener('click', resetTimer);
      clearTimeout(timeout);
    };
  }, [viewMode]);

  const toggleView = () => {
    setViewMode(prev => prev === ViewMode.READING ? ViewMode.IMMERSIVE : ViewMode.READING);
  };

  return (
    <div className="relative w-full h-screen bg-slate-900 overflow-hidden selection:bg-cyan-500/30 text-slate-200">
      
      {/* Background P5 Canvas */}
      <Visualizer />

      {/* Main Overlay Content */}
      <PoemCard 
        isVisible={viewMode === ViewMode.READING} 
        toggleVisibility={toggleView}
      />

      {/* Audio Controls */}
      <div className={`transition-opacity duration-500 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
          <AudioControl />
      </div>

      {/* Bottom Controls */}
      <div className={`fixed bottom-8 left-1/2 transform -translate-x-1/2 z-20 transition-opacity duration-500 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <button
          onClick={toggleView}
          className="group flex items-center gap-3 px-6 py-3 bg-slate-900/20 backdrop-blur-sm border border-slate-500/30 rounded-full hover:bg-slate-800/60 hover:border-cyan-500/50 transition-all duration-300 shadow-lg hover:shadow-cyan-500/10"
        >
          {viewMode === ViewMode.READING ? (
            <>
              <EyeIcon className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium tracking-wide text-slate-300 group-hover:text-white">Enter Immersion</span>
            </>
          ) : (
            <>
              <BookIcon className="w-5 h-5 text-cyan-400 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-medium tracking-wide text-slate-300 group-hover:text-white">Read Poem</span>
            </>
          )}
        </button>
      </div>

      {/* Subtle Title Top Left */}
      <div className={`fixed top-6 left-8 z-20 transition-opacity duration-500 ${showControls ? 'opacity-60' : 'opacity-0'}`}>
         <h1 className="font-serif text-xl tracking-widest text-slate-400 border-l-2 border-cyan-800 pl-4">
             SHIJING · JIAN JIA
         </h1>
      </div>
    </div>
  );
};

const EyeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const BookIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

export default App;
