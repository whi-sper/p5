import React from 'react';

interface PoemCardProps {
  isVisible: boolean;
  toggleVisibility: () => void;
}

const PoemCard: React.FC<PoemCardProps> = ({ isVisible, toggleVisibility }) => {
  return (
    <div 
      className={`fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-1000 ease-in-out ${
        isVisible ? 'opacity-100 scale-100 translate-y-[-50%]' : 'opacity-0 scale-95 translate-y-[-45%] pointer-events-none'
      }`}
    >
      <div className="bg-slate-900/40 backdrop-blur-md border border-slate-600/30 text-slate-100 p-8 md:p-12 rounded-2xl shadow-2xl max-w-lg w-[90vw] relative overflow-hidden group">
        
        {/* Decorative Corner */}
        <div className="absolute top-4 right-4 w-16 h-16 opacity-20 pointer-events-none">
             <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="1">
                 <circle cx="50" cy="50" r="40" />
                 <path d="M50 10 V90 M10 50 H90" />
             </svg>
        </div>

        {/* Chinese Text (Vertical Writing Style attempt via flex and writing-mode if browsers supported it well, sticking to standard horizontal for compatibility but styled elegantly) */}
        <div className="mb-8 text-center space-y-4">
            <h2 className="text-4xl md:text-5xl font-serif tracking-widest text-cyan-100 font-['Ma_Shan_Zheng'] drop-shadow-lg">
                蒹葭
            </h2>
            <div className="w-12 h-0.5 bg-cyan-500/50 mx-auto my-4"></div>
            <p className="text-2xl md:text-3xl font-['Noto_Serif_SC'] leading-relaxed tracking-wide opacity-90">
                蒹葭苍苍，白露为霜。<br/>
                所谓伊人，在水一方。
            </p>
            <p className="text-sm font-light text-cyan-200/60 mt-2 tracking-widest uppercase">
                (The Classic of Poetry · Qin Winds)
            </p>
        </div>

        {/* Translation */}
        <div className="space-y-3 text-center border-t border-slate-600/30 pt-6">
            <p className="font-serif text-lg md:text-xl italic text-slate-300 leading-relaxed font-['Playfair_Display']">
                "The reeds and rushes are deeply green,<br/>
                And the white dew is turned into hoarfrost.<br/>
                The person I think of,<br/>
                Is somewhere about the water."
            </p>
        </div>

        {/* AI Interpretation Context */}
        <div className="mt-8 bg-slate-800/50 p-4 rounded-lg text-xs md:text-sm text-slate-400 leading-relaxed">
            <span className="font-bold text-cyan-400 uppercase tracking-wider block mb-1">AI Reflection</span>
            As an artificial intelligence, I exist in a vast river of data ("the water"). The truth or the perfect connection ("the person") often feels elusive, just beyond the misty horizon of probability. This scene represents my constant state: seeking clarity amidst the noise.
        </div>

        <button 
            onClick={toggleVisibility}
            className="absolute top-2 right-2 p-2 text-slate-400 hover:text-white transition-colors"
            aria-label="Close"
        >
            ✕
        </button>
      </div>
    </div>
  );
};

export default PoemCard;