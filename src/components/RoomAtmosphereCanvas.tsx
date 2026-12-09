import { useEffect, useRef } from 'react';

export type AtmospherePreset =
  | 'none'
  | 'hearth'
  | 'greenhouse'
  | 'evening-shimmer'
  | 'fireflies'
  | 'fire-circle';

interface RoomAtmosphereCanvasProps {
  preset: AtmospherePreset;
  dimmed?: boolean;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  speed: number;
  kind: 'ember' | 'firefly' | 'mote';
  life: number;
  maxLife: number;
}

export function getRoomAtmosphere(roomId: string, isNight: boolean): AtmospherePreset {
  if (roomId === 'grounds') return 'hearth';
  if (roomId === 'corridor') return 'greenhouse';
  if (roomId === 'club' && isNight) return 'evening-shimmer';
  if (roomId === 'garden' && isNight) return 'fireflies';
  if (roomId === 'fire') return 'fire-circle';
  return 'none';
}

export function RoomAtmosphereCanvas({ preset, dimmed = false }: RoomAtmosphereCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (preset === 'none') return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = [];

    const spawnEmber = (originX: number, originY: number, spreadX: number): Particle => ({
      x: originX + (Math.random() - 0.5) * spreadX,
      y: originY + (Math.random() - 0.5) * 18,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -(0.28 + Math.random() * 0.52),
      size: 1.2 + Math.random() * 2.1,
      alpha: 0.5 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      speed: 0.02 + Math.random() * 0.03,
      kind: 'ember',
      life: Math.random() * 90,
      maxLife: 110 + Math.random() * 110,
    });

    const spawnFirefly = (): Particle => ({
      x: width * (0.06 + Math.random() * 0.88),
      y: height * (0.28 + Math.random() * 0.62),
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.16,
      size: 1.8 + Math.random() * 2.2,
      alpha: 0.2 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      speed: 0.015 + Math.random() * 0.022,
      kind: 'firefly',
      life: 0,
      maxLife: 1,
    });

    const spawnMote = (): Particle => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.08 + Math.random() * 0.18,
      vy: -0.06 + Math.random() * 0.14,
      size: 1.3 + Math.random() * 2.2,
      alpha: 0.14 + Math.random() * 0.26,
      phase: Math.random() * Math.PI * 2,
      speed: 0.01 + Math.random() * 0.016,
      kind: 'mote',
      life: 0,
      maxLife: 1,
    });

    // Seed particles cleanly for each selective room preset
    if (preset === 'hearth') {
      for (let i = 0; i < 11; i++) {
        particles.push(spawnEmber(width * 0.46, height * 0.65, width * 0.05));
      }
    } else if (preset === 'fire-circle') {
      for (let i = 0; i < 20; i++) {
        particles.push(spawnEmber(width * 0.55, height * 0.74, width * 0.08));
      }
      for (let i = 0; i < 10; i++) {
        particles.push(spawnFirefly());
      }
    } else if (preset === 'fireflies') {
      for (let i = 0; i < 18; i++) {
        particles.push(spawnFirefly());
      }
    } else if (preset === 'greenhouse') {
      for (let i = 0; i < 20; i++) {
        particles.push(spawnMote());
      }
    } else if (preset === 'evening-shimmer') {
      for (let i = 0; i < 15; i++) {
        particles.push(spawnMote());
      }
    }

    let tick = 0;

    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);

      // Subtle breathing hearth/firelight warmth anchored to the actual fire
      if (preset === 'hearth' || preset === 'fire-circle') {
        const fx = preset === 'hearth' ? width * 0.46 : width * 0.55;
        const fy = preset === 'hearth' ? height * 0.65 : height * 0.74;
        const baseRadius = preset === 'hearth' ? Math.min(width, height) * 0.22 : Math.min(width, height) * 0.3;
        const pulse =
          1 + Math.sin(tick * 0.045) * 0.06 + Math.sin(tick * 0.11) * 0.03;
        const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, baseRadius * pulse);
        glow.addColorStop(0, 'rgba(255, 198, 92, 0.18)');
        glow.addColorStop(0.45, 'rgba(255, 138, 76, 0.08)');
        glow.addColorStop(1, 'rgba(255, 138, 76, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.phase += p.speed;

        if (p.kind === 'ember') {
          p.life += 1;
          p.x += p.vx + Math.sin(p.phase) * 0.24;
          p.y += p.vy;

          const progress = p.life / p.maxLife;
          if (progress >= 1) {
            const originX = preset === 'hearth' ? width * 0.46 : width * 0.55;
            const originY = preset === 'hearth' ? height * 0.65 : height * 0.74;
            const spread = preset === 'hearth' ? width * 0.05 : width * 0.08;
            particles[i] = spawnEmber(originX, originY, spread);
            particles[i].life = 0;
            continue;
          }

          const fade = Math.sin(progress * Math.PI);
          const a = p.alpha * fade;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
          grad.addColorStop(0, `rgba(255, 240, 190, ${a.toFixed(3)})`);
          grad.addColorStop(0.45, `rgba(255, 174, 82, ${(a * 0.7).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255, 138, 76, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'firefly') {
          p.x += p.vx + Math.sin(p.phase * 0.7) * 0.18;
          p.y += p.vy + Math.cos(p.phase * 0.55) * 0.14;

          if (p.x < -10) p.x = width + 10;
          if (p.x > width + 10) p.x = -10;
          if (p.y < height * 0.2) p.vy = Math.abs(p.vy);
          if (p.y > height * 0.92) p.vy = -Math.abs(p.vy);

          const blink = Math.max(0, Math.sin(p.phase)) ** 2;
          const a = (0.08 + blink * 0.72) * p.alpha;
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 4.2);
          grad.addColorStop(0, `rgba(255, 246, 200, ${a.toFixed(3)})`);
          grad.addColorStop(0.4, `rgba(255, 206, 102, ${(a * 0.55).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255, 198, 92, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 4.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Gentle sunlit greenhouse / evening shimmer mote
          p.x += p.vx + Math.sin(p.phase * 0.5) * 0.1;
          p.y += p.vy + Math.cos(p.phase * 0.4) * 0.08;

          if (p.x > width + 12) p.x = -12;
          if (p.x < -12) p.x = width + 12;
          if (p.y > height + 12) p.y = -12;
          if (p.y < -12) p.y = height + 12;

          const shimmer = 0.55 + Math.sin(p.phase) * 0.45;
          const a = p.alpha * shimmer;
          const color =
            preset === 'evening-shimmer'
              ? `rgba(255, 214, 130, ${a.toFixed(3)})`
              : `rgba(255, 248, 224, ${a.toFixed(3)})`;
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [preset]);

  if (preset === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${
        dimmed ? 'opacity-20' : 'opacity-100'
      }`}
    />
  );
}
