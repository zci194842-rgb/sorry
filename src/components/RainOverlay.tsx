import React, { useMemo } from 'react';

export default function RainOverlay() {
  const drops = useMemo(() => {
    return Array.from({ length: 35 }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 2,
      duration: 1 + Math.random() * 0.8,
      height: 15 + Math.random() * 20,
    }));
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none z-35 overflow-hidden bg-slate-900/10">
      {/* Heavy weather fog look */}
      <div className="absolute inset-0 bg-blue-950/20 backdrop-brightness-[0.85] transition-all duration-1000" />
      
      {/* Falling raindrops */}
      {drops.map((drop) => (
        <div
          key={drop.id}
          style={{
            left: `${drop.left}%`,
            animationDelay: `${drop.delay}s`,
            animationDuration: `${drop.duration}s`,
            height: `${drop.height}px`,
          }}
          className="absolute top-[-40px] w-[1px] bg-sky-200/50 rounded-full animate-rain"
        />
      ))}
    </div>
  );
}
