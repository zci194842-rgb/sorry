import { useEffect, useRef } from 'react';
import { ConfettiParticle } from '../types';

interface ConfettiCanvasProps {
  active: boolean;
  color?: string;
}

export default function ConfettiCanvas({ active, color }: ConfettiCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);
  const animationFrameId = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!active) {
      particlesRef.current = [];
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Create a burst of particles
    const colors = color
      ? [color, '#FFFFFF', '#FFB7B2', '#FFDAC1', '#E2F0CB', '#B5EAD7', '#C7CEEA']
      : ['#FF6B6B', '#F06292', '#BA68C8', '#4FC3F7', '#AED581', '#FFD54F', '#FF8A65'];

    const newParticles: ConfettiParticle[] = [];
    const particleCount = 120;

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const velocity = 3 + Math.random() * 10;
      newParticles.push({
        x: canvas.width / 2,
        y: canvas.height * 0.45, // Target the mascot area
        size: 5 + Math.random() * 12,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: Math.cos(angle) * velocity,
        speedY: Math.sin(angle) * velocity - (2 + Math.random() * 4), // biased upwards
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        opacity: 1,
      });
    }

    // Add some random bottom side streams too for fuller effect
    for (let i = 0; i < 40; i++) {
      // Left side launcher
      newParticles.push({
        x: 0,
        y: canvas.height * 0.8,
        size: 6 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: 5 + Math.random() * 10,
        speedY: -10 - Math.random() * 10,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
      });

      // Right side launcher
      newParticles.push({
        x: canvas.width,
        y: canvas.height * 0.8,
        size: 6 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: -5 - Math.random() * 10,
        speedY: -10 - Math.random() * 10,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
        opacity: 1,
      });
    }

    particlesRef.current = [...particlesRef.current, ...newParticles];

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const particles = particlesRef.current;

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.speedX;
        p.y += p.speedY;
        p.speedY += 0.25; // gravity
        p.speedX *= 0.98; // air resistance
        p.rotation += p.rotationSpeed;
        p.opacity -= 0.012;

        if (p.opacity <= 0 || p.y > canvas.height) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.opacity;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;

        // Custom shape: hearts or round confetti
        if (i % 3 === 0) {
          // Draw heart
          ctx.beginPath();
          const d = p.size;
          ctx.moveTo(0, d / 4);
          ctx.quadraticCurveTo(0, 0, d / 2, 0);
          ctx.quadraticCurveTo(d, 0, d, d / 2);
          ctx.quadraticCurveTo(d, (d * 3) / 4, d / 2, d);
          ctx.quadraticCurveTo(0, d * 1.1, -d / 2, d);
          ctx.quadraticCurveTo(-d, (d * 3) / 4, -d, d / 2);
          ctx.quadraticCurveTo(-d, 0, -d / 2, 0);
          ctx.quadraticCurveTo(0, 0, 0, d / 4);
          ctx.fill();
        } else if (i % 3 === 1) {
          // Draw star/diamond
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.7, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.7, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          // Draw circle
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (particles.length > 0) {
        animationFrameId.current = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    render();

    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [active, color]);

  return (
    <canvas
      id="confetti-canvas"
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-50 animate-fade-in"
    />
  );
}
