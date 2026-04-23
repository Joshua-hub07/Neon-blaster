import React, { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div 
      className="w-[1024px] h-[768px] grid gap-[1px] bg-[var(--border)] border border-[var(--border)] shadow-[0_0_40px_rgba(0,243,255,0.1)] relative"
      style={{
        gridTemplateColumns: '280px 1fr 280px',
        gridTemplateRows: '80px 1fr 100px',
      }}
    >
      {/* Header */}
      <header className="col-start-1 col-end-4 row-start-1 bg-[var(--bg)] px-[40px] flex flex-row items-center justify-between border-b border-[var(--border)]">
        <div className="text-[24px] font-bold tracking-[4px] text-[var(--neon-cyan)] drop-shadow-[0_0_10px_var(--neon-cyan)]">
          SYNTH-SNAKE v1.0
        </div>
        <div className="flex gap-[24px] text-[14px] uppercase items-center">
          <div>Score: <span className="text-[var(--neon-green)]">{score.toString().padStart(5, '0')}</span></div>
          <div>Level: <span className="text-[var(--neon-cyan)]">04</span></div>
          <div>BPM: <span className="text-[var(--neon-magenta)]">128</span></div>
        </div>
      </header>

      {/* Snake Game Area (Center Panel) */}
      <main className="col-start-2 row-start-2 flex items-center justify-center relative bg-[radial-gradient(circle_at_center,#0f0f0f_0%,#050505_100%)] overflow-hidden">
        <SnakeGame onScoreChange={setScore} />
        <div className="absolute bottom-[30px] text-center w-full opacity-30 text-[10px] uppercase pointer-events-none">
          USE ARROW KEYS TO NAVIGATE
        </div>
      </main>

      {/* MusicPlayer injects Left aside, Right aside, and Footer */}
      <MusicPlayer />
      
    </div>
  );
}

