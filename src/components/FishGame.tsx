import React, { useState, useEffect, useRef, useMemo } from 'react';

interface FishGameProps {
  onSuccess: () => void;
  onClose: () => void;
  senderName: string;
  targetName: string;
}

interface Fish {
  id: number;
  x: number; // percentage (0-100)
  y: number; // percentage (0-100)
  size: number; // visual scale in pixels
  speed: number;
  direction: number; // -1: left, 1: right
  emoji: string;
}

export default function FishGame({ onSuccess, onClose, senderName, targetName }: FishGameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [playerSize, setPlayerSize] = useState(18); // level rating, size in px
  const [playerPos, setPlayerPos] = useState({ x: 50, y: 55 });
  const [score, setScore] = useState(0);
  const [celebration, setCelebration] = useState(false);
  const gameAreaRef = useRef<HTMLDivElement>(null);
  
  // High-performance background sound using browser AudioContext
  const playBeep = (freq: number, type: OscillatorType, duration: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (_) {}
  };

  // Generate random enemy fish
  const [enemies, setEnemies] = useState<Fish[]>([]);
  const nextIdRef = useRef(0);

  const emojiPool = useMemo(() => [
    { emoji: '🦐', baseSize: 10, minLevel: 1 }, 
    { emoji: '🐡', baseSize: 14, minLevel: 1 },
    { emoji: '🐠', baseSize: 16, minLevel: 1 },
    { emoji: '🦀', baseSize: 12, minLevel: 1 },
    { emoji: '🐟', baseSize: 22, minLevel: 12 },
    { emoji: '🐙', baseSize: 30, minLevel: 20 },
    { emoji: '🦑', baseSize: 26, minLevel: 15 },
    { emoji: '🦈', baseSize: 45, minLevel: 30 },
    { emoji: '🐋', baseSize: 65, minLevel: 45 },
  ], []);

  // Spawn an individual fish helper
  const createEnemyFish = (fromScratch = false): Fish => {
    const isLeft = Math.random() > 0.5;
    const poolIdx = Math.floor(Math.random() * emojiPool.length);
    const item = emojiPool[poolIdx];

    return {
      id: nextIdRef.current++,
      x: fromScratch ? Math.random() * 100 : (isLeft ? -10 : 110),
      y: 15 + Math.random() * 65,
      size: item.baseSize,
      speed: 0.6 + Math.random() * 1.2,
      direction: isLeft ? 1 : -1,
      emoji: item.emoji
    };
  };

  // Start initialization of enemies
  useEffect(() => {
    if (!isPlaying) return;
    const initialList = Array.from({ length: 8 }).map(() => createEnemyFish(true));
    setEnemies(initialList);
    setScore(0);
    setPlayerSize(18);
    setPlayerPos({ x: 50, y: 55 });
    setGameOver(false);
    setCelebration(false);
  }, [isPlaying]);

  // Main game ticks
  useEffect(() => {
    if (!isPlaying || gameOver || celebration) return;

    const interval = setInterval(() => {
      // 1. Move enemies
      setEnemies((prev) => {
        let updated = prev.map((fish) => {
          let nextX = fish.x + (fish.speed * fish.direction * 0.5);
          
          // boundary wrap or reload
          if (fish.direction === 1 && nextX > 115) {
            return createEnemyFish(false);
          } else if (fish.direction === -1 && nextX < -15) {
            return createEnemyFish(false);
          }
          return { ...fish, x: nextX };
        });

        // Keep a minimum counts
        if (updated.length < 8) {
          updated.push(createEnemyFish(false));
        }
        return updated;
      });
    }, 28);

    return () => clearInterval(interval);
  }, [isPlaying, gameOver, celebration]);

  // Collision detection tick
  useEffect(() => {
    if (!isPlaying || gameOver || celebration) return;

    const collisionInterval = setInterval(() => {
      enemies.forEach((fish) => {
        // Measure simplistic distance
        const dx = playerPos.x - fish.x;
        const dy = playerPos.y - fish.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // Responsive collision width threshold (approx 7.0 percentage units based on fish size)
        const hitDistance = (playerSize + fish.size) / 8.5;

        if (distance < hitDistance) {
          // Compare sizes
          if (playerSize >= fish.size) {
            // Eat the enemy!
            playBeep(650, 'sine', 0.15);
            setScore((s) => s + Math.ceil(fish.size / 2));
            setPlayerSize((prevSize) => {
              const newSize = Math.min(prevSize + 1.8, 65);
              if (newSize >= 50) {
                setCelebration(true);
              }
              return newSize;
            });

            // Remove and recreate fish
            setEnemies((prev) => prev.filter((f) => f.id !== fish.id).concat(createEnemyFish(false)));
          } else {
            // Eaten by big fish!
            playBeep(220, 'sawtooth', 0.4);
            setGameOver(true);
          }
        }
      });
    }, 50);

    return () => clearInterval(collisionInterval);
  }, [enemies, playerPos, playerSize, isPlaying, gameOver, celebration]);

  // Pointer movement triggers matching percentage coordinate
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPlaying || gameOver || celebration) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - bounds.left) / bounds.width) * 100;
    const y = ((e.clientY - bounds.top) / bounds.height) * 100;
    
    setPlayerPos({
      x: Math.max(2, Math.min(98, x)),
      y: Math.max(10, Math.min(92, y)),
    });
  };

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-sky-950 via-blue-950 to-indigo-950 text-white z-50 flex flex-col justify-between overflow-hidden relative select-none font-cute animate-scale-up">
      {/* Ocean atmosphere particles (background bubbles) */}
      <div className="absolute inset-x-0 bottom-0 h-40 pointer-events-none overflow-hidden opacity-30 z-0">
        <div className="absolute left-[10%] bottom-2 w-3.5 h-3.5 rounded-full border border-sky-400 animate-bubble-float" style={{ animationDelay: '0.2s', animationDuration: '3.5s' }} />
        <div className="absolute left-[30%] bottom-2 w-5 h-5 rounded-full border border-sky-400 animate-bubble-float" style={{ animationDelay: '1.5s', animationDuration: '5s' }} />
        <div className="absolute left-[55%] bottom-2 w-2.5 h-2.5 rounded-full border border-sky-400 animate-bubble-float" style={{ animationDelay: '0.8s', animationDuration: '4.2s' }} />
        <div className="absolute left-[80%] bottom-2 w-4 h-4 rounded-full border border-sky-400 animate-bubble-float" style={{ animationDelay: '2s', animationDuration: '4.8s' }} />
      </div>

      {/* Undersea floor sandy lighting */}
      <div className="absolute bottom-0 inset-x-0 h-4 bg-amber-900/30 blur-xs border-t border-amber-800/10 pointer-events-none z-0" />

      {/* Header bar */}
      <div className="p-3 bg-black/20 backdrop-blur-md border-b border-white/5 flex items-center justify-between z-10">
        <span className="text-[10px] text-cyan-300 font-bold tracking-widest uppercase">
          🐠 FISH GAME STAGE
        </span>
        <button
          onClick={onClose}
          className="text-xs bg-white/10 hover:bg-white/20 active:scale-90 transition-all font-cute px-2.5 py-1 rounded-full cursor-pointer"
        >
          关闭
        </button>
      </div>

      {/* Game main visual area */}
      {!isPlaying ? (
        /* WELCOME / ENTRY PANEL */
        <div className="flex-1 flex flex-col items-center justify-center p-5 text-center gap-4 z-10 animate-scale-up">
          <div className="text-5xl animate-bounce">🐠</div>
          <div className="flex flex-col gap-1">
            <h3 className="text-lg font-bold text-cyan-200 tracking-wide">
              大鱼吃小鱼
            </h3>
            <p className="text-[10px] text-sky-300 italic tracking-wider max-w-[200px] leading-relaxed mx-auto font-cute">
              "我不过是你的一条鱼.."
            </p>
          </div>
          
          <div className="bg-white/5 border border-white/10 p-3 rounded-2xl text-[10px] text-sky-100 max-w-[245px] leading-relaxed flex flex-col gap-1.5 text-left font-sans">
            <p className="font-semibold text-cyan-300 text-center font-cute text-xs mb-0.5">🎮 游戏规则 🎮</p>
            <p>1. 拖动或滑动屏幕控制小金鱼 🐠</p>
            <p>2. 触碰体积<b>比你小</b>的海洋生物将其吃掉成长 ✨</p>
            <p>3. 极其注意避让<b>体积比你大</b>的饥饿鱼群 🦈</p>
            <p>4. 努力吃小鱼，直到成为深海霸主通关！</p>
          </div>

          <button
            onClick={() => setIsPlaying(true)}
            className="w-full max-w-[160px] py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 hover:brightness-110 active:scale-95 transition-all text-xs font-bold tracking-widest rounded-full shadow-lg shadow-cyan-500/20 uppercase cursor-pointer"
          >
            开始游动 💧
          </button>
        </div>
      ) : gameOver ? (
        /* GAME OVER SCREEN */
        <div className="flex-1 flex flex-col items-center justify-center p-5 text-center gap-4 z-10 animate-scale-up">
          <div className="text-4xl">☠️</div>
          <h3 className="text-[#FFA3A3] text-sm font-bold tracking-wide">
            生命消逝，被大鱼吞噬了..
          </h3>
          <p className="text-[10px] text-slate-300 bg-black/40 p-3 rounded-2xl leading-relaxed max-w-[220px]">
            哼，小池塘容不下我这只。你老实交代，在你的池塘里，到底还养了多少条鱼啊？🥺
          </p>
          <div className="text-slate-400 text-[10.5px]">
            本次成长分数: <span className="text-cyan-300 font-bold font-mono">{score}</span>
          </div>

          <div className="flex gap-2.5 w-full justify-center">
            <button
              onClick={() => setIsPlaying(false)}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 active:scale-95 text-[10.5px] rounded-full transition-all cursor-pointer"
            >
              放弃挣扎
            </button>
            <button
              onClick={() => {
                setGameOver(false);
                setScore(0);
                setPlayerSize(18);
                setPlayerPos({ x: 50, y: 55 });
                setEnemies(Array.from({ length: 8 }).map(() => createEnemyFish(true)));
              }}
              className="px-5 py-2 bg-gradient-to-r from-rose-500 to-pink-600 hover:brightness-110 active:scale-95 text-[10.5px] rounded-full transition-all font-bold cursor-pointer"
            >
              不服！重新挑战 🔄
            </button>
          </div>
        </div>
      ) : celebration ? (
        /* VICTORY SCREEN */
        <div className="flex-1 flex flex-col items-center justify-center p-5 text-center gap-4.5 z-10 animate-scale-up">
          <div className="text-5xl animate-pulse">👑🐳</div>
          <div className="flex flex-col gap-1.5">
            <h3 className="text-[#A2E8BC] text-sm font-bold tracking-wide">
              🎉 达成深海领主！
            </h3>
            <p className="text-[10px] text-emerald-200 italic max-w-[200px] leading-relaxed mx-auto font-cute">
              “我虽然游遍了整片汪洋，却始终离不开你这一汪池塘。💖”
            </p>
          </div>
          <p className="text-[10px] text-[#DCECE3] bg-[#2C6246]/40 p-3.5 rounded-2xl border border-emerald-500/15 leading-relaxed max-w-[240px] font-sans">
            你已经成长到了最大形态！不管你游得多快、吃得多大，你都是 {senderName} 心甘情愿围着你转的那条专属小鱼。
          </p>

          <button
            onClick={() => {
              onSuccess();
              onClose();
            }}
            className="w-full max-w-[180px] py-3 bg-gradient-to-r from-emerald-400 to-sky-500 hover:brightness-110 active:scale-95 text-[11px] font-bold text-slate-900 rounded-full shadow-lg shadow-emerald-500/20 uppercase transition-all tracking-wider animate-bounce cursor-pointer"
          >
            💖 决定原谅他了 (通关)
          </button>
        </div>
      ) : (
        /* ACTIVE IN-GAME SCREEN EFFECT */
        <div
          ref={gameAreaRef}
          onPointerMove={handlePointerMove}
          className="flex-1 relative overflow-hidden bg-sky-950/40 w-full touch-none cursor-crosshair z-10"
        >
          {/* Water light rays background overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-900/10 via-indigo-900/10 to-transparent pointer-events-none" />

          {/* Render Player Fish */}
          <div
            style={{
              left: `${playerPos.x}%`,
              top: `${playerPos.y}%`,
              width: `${playerSize}px`,
              height: `${playerSize}px`,
              marginTop: `-${playerSize / 2}px`,
              marginLeft: `-${playerSize / 2}px`,
            }}
            className="absolute z-20 flex items-center justify-center transition-all duration-75 pointer-events-none filter drop-shadow-[0_2px_4px_rgba(34,211,238,0.4)] animate-pulse"
          >
            {/* The actual fish emoji */}
            <span style={{ fontSize: `${playerSize * 0.9}px` }}>🐠</span>
            {/* Glow shield indicator */}
            <div className="absolute inset-0 border border-cyan-400/35 rounded-full scale-125 animate-ping" style={{ animationDuration: '2s' }} />
          </div>

          {/* Render Enemies */}
          {enemies.map((fish) => (
            <div
              key={fish.id}
              style={{
                left: `${fish.x}%`,
                top: `${fish.y}%`,
                width: `${fish.size}px`,
                height: `${fish.size}px`,
                marginTop: `-${fish.size / 2}px`,
                marginLeft: `-${fish.size / 2}px`,
                transform: fish.direction === 1 ? 'scaleX(-1)' : 'scaleX(1)',
              }}
              className="absolute z-10 flex items-center justify-center transition-all duration-300 pointer-events-none"
            >
              <span style={{ fontSize: `${fish.size * 0.9}px` }}>
                {fish.emoji}
              </span>
              
              {/* Little warning bubble indicator if enemy is bigger than you */}
              {fish.size > playerSize && (
                <span className="absolute -top-3.5 text-[7px] text-rose-400 bg-rose-950/80 px-1 py-0.2 rounded-xs border border-rose-500/20 font-sans tracking-wide">
                  ⚠️ Danger
                </span>
              )}
            </div>
          ))}

          {/* Bottom HUD bar inside active game */}
          <div className="absolute top-2 left-2.5 right-2.5 flex justify-between items-center bg-black/45 backdrop-blur-md px-3 py-1.5 rounded-full text-[9.5px] border border-white/5 pointer-events-none select-none z-30 font-cute font-medium">
            <span className="text-cyan-400 flex items-center gap-1">
              <span>🎏</span> 我不过是你的一条鱼..
            </span>
            <div className="flex gap-3">
              <span>⭐ 分数: {score}</span>
              <span className="text-pink-300 font-bold">📏 它的尺寸: {Math.round(playerSize)}mm</span>
            </div>
          </div>
        </div>
      )}

      {/* Footer message / info panel */}
      <div className="p-2.5 bg-black/[0.15] border-t border-white/5 text-center text-[9px] text-sky-200/70 z-10 font-sans leading-tight">
        <span>滑动屏幕小金鱼会自动游向你的手指位置哦</span>
      </div>
    </div>
  );
}
