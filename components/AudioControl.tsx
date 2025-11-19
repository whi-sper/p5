
import React, { useState, useEffect, useRef } from 'react';

const AudioControl: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const nodesRef = useRef<any[]>([]);
  const intervalRef = useRef<number | null>(null);

  // Pentatonic Scale (D Minorish: D, F, G, A, C)
  // Frequencies for D4, F4, G4, A4, C5, D5
  const SCALE = [293.66, 349.23, 392.00, 440.00, 523.25, 587.33];

  const initAudio = () => {
    const CtxClass = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new CtxClass();
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0.4; // Master volume
    masterGain.connect(ctx.destination);

    audioCtxRef.current = ctx;
    masterGainRef.current = masterGain;
    return { ctx, masterGain };
  };

  const createWind = (ctx: AudioContext, dest: AudioNode) => {
    // Create White Noise buffer
    const bufferSize = 2 * ctx.sampleRate;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    // Filter for Wind sound (Lowpass varying over time)
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = 1; 
    filter.frequency.value = 400;

    // LFO to modulate wind intensity
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.1; // Slow wind swells

    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 300; // Modulation depth

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.value = 0.15; // Wind volume

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    noise.start();
    lfo.start();

    nodesRef.current.push(noise, lfo, gain, filter, lfoGain);
  };

  const createDrone = (ctx: AudioContext, dest: AudioNode) => {
    // Two oscillators slightly detuned for a "shimmering" drone
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 146.83; // D3

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 220.00; // A3

    const gain = ctx.createGain();
    gain.gain.value = 0.05;

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(dest);

    osc1.start();
    osc2.start();

    nodesRef.current.push(osc1, osc2, gain);
  };

  const playChime = (ctx: AudioContext, dest: AudioNode) => {
    const freq = SCALE[Math.floor(Math.random() * SCALE.length)];
    
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.1); // Attack
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 3.0); // Decay

    // Pan the sound randomly left or right
    const panner = ctx.createStereoPanner();
    panner.pan.value = Math.random() * 2 - 1;

    osc.connect(gain);
    gain.connect(panner);
    panner.connect(dest);

    osc.start();
    osc.stop(ctx.currentTime + 3.5);

    // Cleanup logic would go here in a rigorous system, but standard GC handles short nodes reasonably well in small apps
  };

  const toggleAudio = async () => {
    if (isPlaying) {
      // Stop
      if (audioCtxRef.current) {
        await audioCtxRef.current.suspend();
      }
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      setIsPlaying(false);
    } else {
      // Start
      let ctx = audioCtxRef.current;
      let master = masterGainRef.current;

      if (!ctx) {
        const init = initAudio();
        ctx = init.ctx;
        master = init.masterGain;
        
        // Initialize persistent sounds
        createWind(ctx, master);
        createDrone(ctx, master);
      }

      await ctx.resume();
      setIsPlaying(true);

      // Start random chimes
      if (!intervalRef.current) {
        intervalRef.current = window.setInterval(() => {
          if (ctx && master && Math.random() > 0.6) { // 40% chance every 2.5s
            playChime(ctx, master);
          }
        }, 2500);
      }
    }
  };

  useEffect(() => {
    return () => {
        // Cleanup on unmount
        if (audioCtxRef.current) {
            audioCtxRef.current.close();
        }
        if (intervalRef.current) {
            window.clearInterval(intervalRef.current);
        }
    }
  }, []);

  return (
    <button
      onClick={toggleAudio}
      className="fixed bottom-8 right-8 z-50 group flex items-center justify-center w-12 h-12 bg-slate-900/40 backdrop-blur-md border border-slate-500/30 rounded-full hover:bg-slate-800/60 hover:border-cyan-500/50 transition-all duration-300 shadow-lg hover:shadow-cyan-500/10"
      aria-label={isPlaying ? "Mute Ambient Sound" : "Play Ambient Sound"}
    >
      {isPlaying ? (
        <div className="flex gap-1 items-end h-4">
            <span className="w-0.5 bg-cyan-400 animate-[pulse_1s_ease-in-out_infinite] h-2"></span>
            <span className="w-0.5 bg-cyan-400 animate-[pulse_1.5s_ease-in-out_infinite] h-4"></span>
            <span className="w-0.5 bg-cyan-400 animate-[pulse_1.2s_ease-in-out_infinite] h-3"></span>
        </div>
      ) : (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5 text-slate-400 group-hover:text-cyan-400 group-hover:scale-110 transition-all">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        </svg>
      )}
    </button>
  );
};

export default AudioControl;
