import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX } from 'lucide-react';

// --- Types & Constants ---
type Point = { x: number; y: number };
const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };
const GAME_SPEED = 120;

const TRACKS = [
  { id: 1, title: 'AI_GEN_TRACK_01.WAV', url: 'https://actions.google.com/sounds/v1/science_fiction/sci_fi_computer_ambient.ogg' },
  { id: 2, title: 'NEURAL_NET_LULLABY.MP3', url: 'https://actions.google.com/sounds/v1/science_fiction/alien_breath.ogg' },
  { id: 3, title: 'VOID_RESONANCE.FLAC', url: 'https://actions.google.com/sounds/v1/science_fiction/space_wind.ogg' },
];

export default function App() {
  // --- Game State ---
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  
  const directionRef = useRef(direction);

  // --- Music State ---
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // --- Game Logic ---
  const generateFood = useCallback((): Point => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // eslint-disable-next-line no-loop-func
      if (!snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    return newFood;
  }, [snake]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setGameOver(false);
    setFood(generateFood());
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys and space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (gameOver) {
        if (e.key === 'Enter') resetGame();
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (directionRef.current.y !== 1) {
            setDirection({ x: 0, y: -1 });
            directionRef.current = { x: 0, y: -1 };
          }
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (directionRef.current.y !== -1) {
            setDirection({ x: 0, y: 1 });
            directionRef.current = { x: 0, y: 1 };
          }
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (directionRef.current.x !== 1) {
            setDirection({ x: -1, y: 0 });
            directionRef.current = { x: -1, y: 0 };
          }
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (directionRef.current.x !== -1) {
            setDirection({ x: 1, y: 0 });
            directionRef.current = { x: 1, y: 0 };
          }
          break;
        case 'p':
        case 'P':
        case 'Escape':
          setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Self collision
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore(s => s + 10);
          setFood(generateFood());
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const interval = setInterval(moveSnake, GAME_SPEED);
    return () => clearInterval(interval);
  }, [food, gameOver, isPaused, generateFood]);

  // --- Music Logic ---
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Audio play error:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
  const prevTrack = () => setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);

  return (
    <div className="min-h-screen bg-[#050505] text-[#00ffff] font-mono flex flex-col items-center justify-center p-4 relative overflow-hidden">
      <div className="scanlines"></div>
      <div className="crt-flicker"></div>

      {/* Header */}
      <header className="mb-8 text-center z-10">
        <h1 className="text-4xl md:text-6xl font-bold glitch-text uppercase tracking-widest" data-text="SYSTEM.SNAKE_OS">
          SYSTEM.SNAKE_OS
        </h1>
        <p className="text-[#ff00ff] mt-2 text-sm md:text-base uppercase tracking-widest">
          &gt; INITIALIZING NEURAL LINK...
        </p>
      </header>

      <div className="flex flex-col md:flex-row gap-8 z-10 w-full max-w-5xl items-center md:items-start justify-center">
        
        {/* Left Panel: Stats & Info */}
        <div className="border-glitch p-6 bg-black/80 w-full md:w-64 flex flex-col gap-6">
          <div>
            <h2 className="text-[#ff00ff] border-b border-[#ff00ff] pb-1 mb-2 uppercase text-sm">Session_Data</h2>
            <div className="text-2xl">SCORE: {score.toString().padStart(4, '0')}</div>
            <div className="text-sm mt-2 opacity-70">STATUS: {gameOver ? 'TERMINATED' : isPaused ? 'SUSPENDED' : 'ACTIVE'}</div>
          </div>

          <div>
            <h2 className="text-[#ff00ff] border-b border-[#ff00ff] pb-1 mb-2 uppercase text-sm">Controls</h2>
            <ul className="text-sm space-y-1 opacity-80">
              <li>[W,A,S,D] / ARROWS : MOVE</li>
              <li>[P] / ESC : PAUSE</li>
              <li>[ENTER] : REBOOT</li>
            </ul>
          </div>
        </div>

        {/* Center Panel: Game Board */}
        <div className="relative border-glitch bg-black p-2">
          <div 
            className="grid bg-[#0a0a0a]" 
            style={{ 
              gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              width: 'min(80vw, 400px)',
              height: 'min(80vw, 400px)'
            }}
          >
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
              const x = i % GRID_SIZE;
              const y = Math.floor(i / GRID_SIZE);
              const isSnake = snake.some(segment => segment.x === x && segment.y === y);
              const isHead = snake[0].x === x && snake[0].y === y;
              const isFood = food.x === x && food.y === y;

              return (
                <div
                  key={i}
                  className={`
                    w-full h-full border border-[#00ffff]/10
                    ${isHead ? 'bg-[#ff00ff] shadow-[0_0_10px_#ff00ff]' : ''}
                    ${isSnake && !isHead ? 'bg-[#00ffff] shadow-[0_0_5px_#00ffff]' : ''}
                    ${isFood ? 'bg-[#00ff00] shadow-[0_0_8px_#00ff00] animate-pulse' : ''}
                  `}
                />
              );
            })}
          </div>

          {gameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center backdrop-blur-sm">
              <h2 className="text-4xl text-[#ff00ff] glitch-text mb-4" data-text="SYSTEM_FAILURE">SYSTEM_FAILURE</h2>
              <p className="mb-6">FINAL_SCORE: {score}</p>
              <button 
                onClick={resetGame}
                className="border border-[#00ffff] px-6 py-2 hover:bg-[#00ffff] hover:text-black transition-colors uppercase tracking-widest cursor-pointer"
              >
                Reboot_Sequence
              </button>
            </div>
          )}

          {isPaused && !gameOver && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
              <h2 className="text-3xl text-[#00ffff] animate-pulse tracking-widest">SYSTEM_PAUSED</h2>
            </div>
          )}
        </div>

        {/* Right Panel: Music Player */}
        <div className="border-glitch p-6 bg-black/80 w-full md:w-72 flex flex-col gap-4">
          <h2 className="text-[#ff00ff] border-b border-[#ff00ff] pb-1 uppercase text-sm">Audio_Subsystem</h2>
          
          <div className="bg-[#0a0a0a] border border-[#00ffff]/30 p-3 relative overflow-hidden">
            <div className="text-xs text-[#00ffff]/60 mb-1">NOW_PLAYING:</div>
            <div className="text-sm truncate animate-pulse">
              {TRACKS[currentTrackIndex].title}
            </div>
            {isPlaying && (
              <div className="absolute bottom-0 left-0 h-1 bg-[#ff00ff] animate-[pulse_2s_infinite] w-full opacity-50"></div>
            )}
          </div>

          <div className="flex items-center justify-between mt-2">
            <button onClick={prevTrack} className="p-2 hover:text-[#ff00ff] hover:bg-[#00ffff]/10 transition-colors cursor-pointer">
              <SkipBack size={20} />
            </button>
            <button onClick={togglePlay} className="p-3 border border-[#00ffff] hover:bg-[#00ffff] hover:text-black transition-colors rounded-full cursor-pointer">
              {isPlaying ? <Pause size={24} /> : <Play size={24} className="ml-1" />}
            </button>
            <button onClick={nextTrack} className="p-2 hover:text-[#ff00ff] hover:bg-[#00ffff]/10 transition-colors cursor-pointer">
              <SkipForward size={20} />
            </button>
          </div>

          <div className="flex items-center justify-between mt-4 border-t border-[#00ffff]/20 pt-4">
            <span className="text-xs opacity-70">OUTPUT_LEVEL</span>
            <button onClick={() => setIsMuted(!isMuted)} className="hover:text-[#ff00ff] transition-colors cursor-pointer">
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>

          <audio 
            ref={audioRef} 
            src={TRACKS[currentTrackIndex].url} 
            onEnded={nextTrack}
            loop={false}
          />
        </div>

      </div>
      
      <footer className="mt-12 text-xs opacity-50 z-10 tracking-widest">
        V 1.0.4 // UNAUTHORIZED ACCESS DETECTED
      </footer>
    </div>
  );
}
