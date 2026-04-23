import React, { useEffect, useRef, useState } from 'react';
import { useInterval } from '../hooks/useInterval';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const CANVAS_SIZE = 400; // 20 * 20

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };
const INITIAL_SPEED = 150;

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export default function SnakeGame({ onScoreChange }: SnakeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [isGameOver, setIsGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);

  // Focus the div when clicked to ensure keyboard events are caught
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    onScoreChange(score);
  }, [score, onScoreChange]);

  const generateFood = (): Point => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Make sure food isn't on the snake
      const onSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  };

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setFood(generateFood());
    setIsGameOver(false);
    setIsPaused(true);
    setSpeed(null);
    setScore(0);
  };

  const startGame = () => {
    if (isGameOver) {
      resetGame();
    }
    setIsPaused(false);
    setSpeed(INITIAL_SPEED);
    setIsGameOver(false);
    containerRef.current?.focus();
  };

  const pauseGame = () => {
    setIsPaused(true);
    setSpeed(null);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault(); // prevent scrolling
      if (e.code === 'Space') {
        if (isGameOver) resetGame();
        else if (isPaused) startGame();
        else pauseGame();
        return;
      }

      if (isPaused || isGameOver) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (direction.y !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (direction.y !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (direction.x !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (direction.x !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isPaused, isGameOver]);

  const gameLoop = () => {
    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = {
        x: head.x + direction.x,
        y: head.y + direction.y,
      };

      // Check collision with walls
      if (
        newHead.x < 0 ||
        newHead.x >= GRID_SIZE ||
        newHead.y < 0 ||
        newHead.y >= GRID_SIZE
      ) {
        setSpeed(null);
        setIsGameOver(true);
        return prevSnake;
      }

      // Check collision with self
      if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
        setSpeed(null);
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Check food interaction
      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood());
        // slightly increase speed
        setSpeed(s => (s ? Math.max(50, s - 2) : s));
      } else {
        newSnake.pop(); // Remove tail if no food eaten
      }

      return newSnake;
    });
  };

  useInterval(gameLoop, speed);

  // Drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear board
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Draw snake-grid simulation background
    const pxSize = CANVAS_SIZE / GRID_SIZE;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)'; // var(--glass)
    for (let x = 0; x < GRID_SIZE; x++) {
      for (let y = 0; y < GRID_SIZE; y++) {
        ctx.fillRect(x * pxSize + 1, y * pxSize + 1, pxSize - 2, pxSize - 2);
      }
    }

    // Draw Food with Neon Glow
    ctx.shadowBlur = 10;
    ctx.shadowColor = '#ff00ff'; // neon magenta
    ctx.fillStyle = '#ff00ff';
    ctx.beginPath();
    ctx.arc(
      food.x * pxSize + pxSize / 2,
      food.y * pxSize + pxSize / 2,
      pxSize / 2 - 2,
      0,
      2 * Math.PI
    );
    ctx.fill();

    // Draw Snake with Neon Glow
    snake.forEach((segment, index) => {
      ctx.shadowBlur = index === 0 ? 12 : 8;
      ctx.shadowColor = index === 0 ? '#ffffff' : '#39ff14'; // white head, green body
      ctx.fillStyle = index === 0 ? '#ffffff' : '#39ff14';

      ctx.fillRect(
        segment.x * pxSize + 1,
        segment.y * pxSize + 1,
        pxSize - 2,
        pxSize - 2
      );
    });

    // Reset shadow for next tick
    ctx.shadowBlur = 0;

  }, [snake, food]);

  return (
    <div 
      className="relative outline-none flex items-center justify-center cursor-default" 
      ref={containerRef}
      tabIndex={0}
    >
      <div className="border-[2px] border-[var(--border)] p-[4px] bg-[rgba(0,0,0,0.5)] relative">
        <canvas
          ref={canvasRef}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          className="block"
        />
        
        {/* Overlays */}
        {(isPaused || isGameOver) && (
          <div className="absolute inset-[4px] bg-black/60 flex items-center justify-center flex-col z-10 backdrop-blur-sm">
            {isGameOver ? (
              <>
                <h2 className="text-3xl font-bold text-[var(--neon-magenta)] drop-shadow-[0_0_10px_var(--neon-magenta)] mb-2 tracking-[4px]">GAME OVER</h2>
                <p className="text-lg text-[var(--neon-green)] mb-6">Score: {score}</p>
                <button 
                  onClick={resetGame}
                  className="px-6 py-2 bg-[var(--glass)] border border-[var(--neon-cyan)] text-[var(--neon-cyan)] text-[12px] uppercase tracking-[2px] transition-all hover:bg-[var(--neon-cyan)] hover:text-black hover:shadow-[0_0_15px_var(--neon-cyan)]"
                >
                  Play Again
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={startGame}
                  className="px-6 py-2 bg-[var(--glass)] border border-[var(--neon-green)] text-[var(--neon-green)] text-[12px] uppercase tracking-[2px] transition-all hover:bg-[var(--neon-green)] hover:text-black hover:shadow-[0_0_15px_var(--neon-green)]"
                >
                  Start Sequence
                </button>
                <div className="mt-6 flex flex-col items-center text-[10px] text-[var(--neon-cyan)] opacity-70 tracking-widest uppercase text-center space-y-1">
                  <span>Press Space to pause/resume</span>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

