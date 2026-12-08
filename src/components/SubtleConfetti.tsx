import { useEffect, useRef } from 'react';

export interface SubtleConfettiProps {
  active: boolean;
}

interface ConfettiParticle {
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  rotation: number;
  vr: number;
  wobblePhase: number;
  wobbleSpeed: number;
  tiltPhase: number;
  tiltSpeed: number;
  opacity: number;
  color: string;
}

const CONFETTI_COLORS = [
  '#F27D26',
  '#FF9E57',
  '#7C3AED',
  '#C4B5FD',
  '#F5F3FF',
] as const;

const PARTICLE_COUNT = 52;

function createParticle(
  viewportWidth: number,
  viewportHeight: number,
  initialWave: boolean,
): ConfettiParticle {
  return {
    x: Math.random() * viewportWidth,
    y: initialWave
      ? -(Math.random() * Math.max(viewportHeight * 0.6, 320) + 12)
      : -(Math.random() * 40 + 12),
    width: 5 + Math.random() * 4,
    height: 9 + Math.random() * 5,
    vx: (Math.random() - 0.5) * 0.45,
    vy: 1.25 + Math.random() * 1.15,
    rotation: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 0.045,
    wobblePhase: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.02 + Math.random() * 0.025,
    tiltPhase: Math.random() * Math.PI * 2,
    tiltSpeed: 0.04 + Math.random() * 0.04,
    opacity: 0.36 + Math.random() * 0.34,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
  };
}

export function SubtleConfetti({ active }: SubtleConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const startRef = useRef<(() => void) | null>(null);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles: ConfettiParticle[] = [];
    let fadeAlpha = 0;
    let lastTime = performance.now();

    function resize() {
      if (!canvas || !ctx) return;
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function tick(now: number) {
      if (!ctx) return;
      const dt = Math.min((now - lastTime) / 16.6667, 2.5);
      lastTime = now;

      if (activeRef.current) {
        fadeAlpha = Math.min(1, fadeAlpha + 0.08 * dt);
      } else {
        fadeAlpha = Math.max(0, fadeAlpha - 0.055 * dt);
      }

      ctx.clearRect(0, 0, width, height);

      if (fadeAlpha <= 0 && !activeRef.current) {
        particles = [];
        rafId = 0;
        return;
      }

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.wobblePhase += p.wobbleSpeed * dt;
        p.tiltPhase += p.tiltSpeed * dt;
        p.x += (p.vx + Math.sin(p.wobblePhase) * 0.45) * dt;
        p.y += p.vy * dt;
        p.rotation += p.vr * dt;

        if (p.y > height + 24) {
          if (activeRef.current) {
            particles[i] = createParticle(width, height, false);
            continue;
          }
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const tiltScale = Math.max(0.25, Math.abs(Math.cos(p.tiltPhase)));

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, tiltScale);
        ctx.globalAlpha = p.opacity * fadeAlpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.roundRect(-p.width / 2, -p.height / 2, p.width, p.height, 1.5);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    }

    startRef.current = () => {
      fadeAlpha = 1;
      particles = Array.from({ length: PARTICLE_COUNT }, () =>
        createParticle(width, height, true),
      );
      if (!rafId) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    if (activeRef.current) {
      startRef.current();
    }

    return () => {
      startRef.current = null;
      window.removeEventListener('resize', resize);
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      ctx.clearRect(0, 0, width, height);
    };
  }, []);

  useEffect(() => {
    if (active) {
      startRef.current?.();
    }
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
    />
  );
}
