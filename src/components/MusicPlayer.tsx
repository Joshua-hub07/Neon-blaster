import React, { useState, useEffect, useRef } from 'react';

const TRACKS = [
  { id: 1, title: 'Neural Synthwave Phase 1', artist: 'AI Alpha', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3' },
  { id: 2, title: 'Deep Learning Ambient', artist: 'AI Beta', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3' },
  { id: 3, title: 'Quantum Matrix Beats', artist: 'AI Gamma', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3' }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);

  // Audio References
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number>();
  
  // Audio Context References
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  // Setup Audio Context when audio element is ready
  useEffect(() => {
    if (!audioRef.current) return;
    
    audioRef.current.volume = volume;
  }, []);

  const initAudioContext = () => {
    if (!audioCtxRef.current) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      
      const source = ctx.createMediaElementSource(audioRef.current!);
      source.connect(analyser);
      analyser.connect(ctx.destination);
      
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      sourceRef.current = source;
    }

    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
  };

  useEffect(() => {
    if (isPlaying) {
      initAudioContext();
      audioRef.current?.play().catch(e => {
        console.error("Audio playback failed:", e);
        setIsPlaying(false);
      });
      drawVisualizer();
    } else {
      audioRef.current?.pause();
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const toggleMute = () => {
    if (audioRef.current) {
      audioRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (audioRef.current) {
      audioRef.current.volume = val;
      if (val > 0 && isMuted) {
        setIsMuted(false);
        audioRef.current.muted = false;
      }
    }
  };

  const handleTrackEnded = () => {
    playNext();
  };

  const drawVisualizer = () => {
    if (!canvasRef.current || !analyserRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const WIDTH = canvas.width;
    const HEIGHT = canvas.height;

    const renderFrame = () => {
      animationRef.current = requestAnimationFrame(renderFrame);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      
      const barWidth = (WIDTH / bufferLength) * 2.5;
      let barHeight;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        barHeight = dataArray[i] / 2.5;

        // Custom theme coloring for bars
        const gradient = ctx.createLinearGradient(0, HEIGHT, 0, 0);
        gradient.addColorStop(0, '#00f3ff'); // neon cyan
        gradient.addColorStop(1, '#ff00ff'); // neon magenta

        ctx.fillStyle = gradient;
        ctx.fillRect(x, HEIGHT - barHeight, barWidth, barHeight);

        x += barWidth + 1;
      }
    };

    renderFrame();
  };

  return (
    <>
      {/* Left Panel: Track List */}
      <aside className="bg-[var(--bg)] border-r border-[var(--border)] p-[20px] flex flex-col row-start-2 col-start-1">
        <div className="text-[10px] text-[var(--neon-cyan)] opacity-60 mb-[4px] uppercase">Track List</div>
        {TRACKS.map((track, idx) => {
          const isActive = idx === currentTrackIndex;
          return (
            <div 
              key={track.id}
              onClick={() => { setCurrentTrackIndex(idx); setIsPlaying(true); }}
              className={`p-[12px] mb-[8px] border cursor-pointer transition-all duration-300 ${isActive ? 'border-[var(--neon-cyan)] bg-[var(--glass)]' : 'border-transparent hover:bg-[rgba(255,255,255,0.05)]'}`}
            >
              <div className="text-[13px]">{track.title}</div>
              <div className="text-[11px] opacity-50 mt-[2px]">{track.artist}</div>
            </div>
          );
        })}
        
        <div className="mt-auto border border-[var(--border)] p-[15px] bg-[var(--glass)]">
          <div className="text-[10px] text-[var(--neon-cyan)] opacity-60 mb-[4px] uppercase">Game Mode</div>
          <div className="text-[12px]">Music Speed Link: ON</div>
        </div>
      </aside>

      {/* Right Panel: Visualizer */}
      <aside className="bg-[var(--bg)] border-l border-[var(--border)] p-[20px] flex flex-col row-start-2 col-start-3">
        <div className="text-[10px] text-[var(--neon-cyan)] opacity-60 mb-[4px] uppercase">Spectral Data</div>
        <div className="h-[120px] w-full mt-[20px] relative">
          <canvas 
            ref={canvasRef} 
            width={300} 
            height={120} 
            className="w-full h-full block"
          />
          {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center text-[10px] opacity-50 uppercase tracking-widest text-center">
              Awaiting<br/>Signal
            </div>
          )}
        </div>
        
        <div className="mt-[30px]">
          <div className="text-[10px] text-[var(--neon-cyan)] opacity-60 mb-[4px] uppercase">Now Playing</div>
          <div className="text-[14px] text-[var(--neon-cyan)] truncate">{currentTrack.title}</div>
          <div className="text-[11px] opacity-70 truncate">{currentTrack.artist}</div>
        </div>
      </aside>

      {/* Footer: Controls */}
      <footer className="col-start-1 col-end-4 row-start-3 bg-[var(--bg)] border-t border-[var(--border)] px-[40px] flex flex-row items-center">
        <div className="flex flex-row items-center gap-[24px]">
          <div 
            onClick={playPrev}
            className="w-[44px] h-[44px] rounded-full border border-[var(--neon-cyan)] flex items-center justify-center text-[var(--neon-cyan)] cursor-pointer text-[12px] uppercase hover:bg-[var(--neon-cyan)] hover:text-black hover:shadow-[0_0_15px_var(--neon-cyan)] transition-all"
          >
            Prev
          </div>
          <div 
            onClick={togglePlay}
            className="w-[44px] h-[44px] rounded-full border border-[var(--neon-magenta)] flex items-center justify-center text-[var(--neon-magenta)] cursor-pointer text-[12px] uppercase hover:bg-[var(--neon-magenta)] hover:text-black hover:shadow-[0_0_15px_var(--neon-magenta)] transition-all"
          >
            {isPlaying ? 'Pause' : 'Play'}
          </div>
          <div 
            onClick={playNext}
            className="w-[44px] h-[44px] rounded-full border border-[var(--neon-cyan)] flex items-center justify-center text-[var(--neon-cyan)] cursor-pointer text-[12px] uppercase hover:bg-[var(--neon-cyan)] hover:text-black hover:shadow-[0_0_15px_var(--neon-cyan)] transition-all"
          >
            Next
          </div>
        </div>

        <div className="flex-grow mx-[40px] h-[4px] bg-[var(--glass)] relative group flex items-center">
          <input 
            type="range" 
            min="0" 
            max="1" 
            step="0.01" 
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className="w-full absolute inset-0 opacity-0 cursor-pointer z-10"
          />
          <div 
            className="h-full bg-[var(--neon-cyan)] shadow-[0_0_10px_var(--neon-cyan)]"
            style={{ width: `${(isMuted ? 0 : volume) * 100}%` }}
          />
          <div className="text-[12px] opacity-70 absolute top-[12px] left-0">VOL: {Math.round((isMuted ? 0 : volume) * 100)}%</div>
          <div className="text-[12px] opacity-70 absolute top-[12px] right-0 cursor-pointer hover:text-[var(--neon-cyan)] z-20" onClick={toggleMute}>
            {isMuted ? 'UNMUTE' : 'MUTE'}
          </div>
        </div>

        <div className="text-right">
          <div className="text-[10px] text-[var(--neon-cyan)] opacity-60 mb-[4px] uppercase">System Status</div>
          <div className="text-[11px] text-[var(--neon-green)]">{isPlaying ? 'ONLINE / SYNCED' : 'STANDBY'}</div>
        </div>

        {/* Hidden Audio Element */}
        <audio 
          ref={audioRef} 
          src={currentTrack.url} 
          onEnded={handleTrackEnded}
          crossOrigin="anonymous" 
        />
      </footer>
    </>
  );
}

