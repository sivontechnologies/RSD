import { useEffect, useRef } from 'react';

interface SpatialNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulsePhase: number;
}

interface FloatingShape {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vAngle: number;
  sides: 4 | 6;
}

/**
 * Permanent Dark-Mode 60fps HTML5 Canvas Architectural Motion Background
 * Renders deep midnight obsidian gradient, moving CAD grid, rotating wireframe
 * polygons, drifting constellation nodes, and mouse-reactive golden lines.
 */
export function AmbientStudioBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -9999, y: -9999 };

    const nodeCount = Math.min(Math.floor((width * height) / 18000), 68);
    const nodes: SpatialNode[] = Array.from({ length: nodeCount }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.32 + Math.random() * 0.34;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.5 + Math.random() * 1.8,
        pulsePhase: Math.random() * Math.PI * 2,
      };
    });

    const shapes: FloatingShape[] = Array.from({ length: 7 }, (_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.2 + Math.random() * 0.18;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 46 + Math.random() * 68,
        angle: Math.random() * Math.PI * 2,
        vAngle: (i % 2 === 0 ? 1 : -1) * (0.0034 + Math.random() * 0.0032),
        sides: i % 2 === 0 ? 4 : 6,
      };
    });

    let gridOffset = 0;

    function handleResize() {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    function handleMouseMove(e: MouseEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    }

    function handleMouseLeave() {
      mouse.x = -9999;
      mouse.y = -9999;
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    function drawPolygon(
      cx: number,
      cy: number,
      radius: number,
      sides: number,
      rotation: number
    ) {
      if (!ctx) return;
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const theta = rotation + (i * 2 * Math.PI) / sides;
        const px = cx + radius * Math.cos(theta);
        const py = cy + radius * Math.sin(theta);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }

    function render() {
      if (!ctx) return;

      // 1. Rich Midnight Obsidian Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      bgGrad.addColorStop(0, '#070A11');
      bgGrad.addColorStop(0.5, '#0D1422');
      bgGrad.addColorStop(1, '#080C14');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Ambient Moving Radial Spotlights
      const time = performance.now() * 0.00082;
      const orb1X = width * 0.25 + Math.cos(time) * 140;
      const orb1Y = height * 0.3 + Math.sin(time * 0.8) * 100;
      const rad1 = ctx.createRadialGradient(orb1X, orb1Y, 10, orb1X, orb1Y, 380);
      rad1.addColorStop(0, 'rgba(197, 160, 89, 0.17)');
      rad1.addColorStop(1, 'rgba(197, 160, 89, 0)');
      ctx.fillStyle = rad1;
      ctx.fillRect(0, 0, width, height);

      const orb2X = width * 0.78 + Math.sin(time * 0.9) * 150;
      const orb2Y = height * 0.72 + Math.cos(time * 0.7) * 110;
      const rad2 = ctx.createRadialGradient(orb2X, orb2Y, 10, orb2X, orb2Y, 420);
      rad2.addColorStop(0, 'rgba(45, 212, 191, 0.09)');
      rad2.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = rad2;
      ctx.fillRect(0, 0, width, height);

      // 3. Moving Architectural Drafting Grid
      gridOffset = (gridOffset + 0.46) % 64;
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(197, 160, 89, 0.06)';
      ctx.beginPath();
      for (let x = gridOffset; x < width; x += 64) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = gridOffset; y < height; y += 64) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 4. Floating Rotating Geometric Architectural Frames
      for (const s of shapes) {
        s.x += s.vx;
        s.y += s.vy;
        s.angle += s.vAngle;

        if (s.x < -120) s.x = width + 120;
        if (s.x > width + 120) s.x = -120;
        if (s.y < -120) s.y = height + 120;
        if (s.y > height + 120) s.y = -120;

        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(197, 160, 89, 0.16)';
        drawPolygon(s.x, s.y, s.size, s.sides, s.angle);

        ctx.strokeStyle = 'rgba(197, 160, 89, 0.08)';
        drawPolygon(s.x, s.y, s.size * 0.65, s.sides, -s.angle * 0.8);
      }

      // 5. Constellation Nodes & Mouse-Reactive Golden Drafting Connections
      const maxDist = 155;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        n.pulsePhase += 0.03;

        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.28;
            ctx.strokeStyle = `rgba(197, 160, 89, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const mDist = Math.hypot(n.x - mouse.x, n.y - mouse.y);
        if (mDist < 190) {
          const mAlpha = (1 - mDist / 190) * 0.55;
          ctx.strokeStyle = `rgba(229, 193, 123, ${mAlpha})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        const pulse = 0.75 + 0.25 * Math.sin(n.pulsePhase);
        ctx.fillStyle = `rgba(229, 193, 123, ${0.68 * pulse})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    }

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 block h-full w-full"
      aria-hidden="true"
    />
  );
}
