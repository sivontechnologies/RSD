import { useEffect, useRef, useState } from 'react';

/**
 * Custom Architectural Drafting Reticle Cursor
 * - Instant inner golden diamond dot
 * - Smooth spring-lerping outer architectural ring with compass ticks
 * - Morphs & rotates 45deg when hovering interactive controls (buttons, links, inputs)
 * - Automatically disabled on touch devices
 */
export function CustomStudioCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [clicking, setClicking] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (!isFinePointer) return;

    setEnabled(true);
    document.documentElement.classList.add('custom-cursor-ready');

    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { x: target.x, y: target.y };
    let rafId = 0;

    function onMouseMove(e: MouseEvent) {
      target.x = e.clientX;
      target.y = e.clientY;
      setVisible(true);

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${target.x}px, ${target.y}px, 0)`;
      }

      const el = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        el?.closest(
          'button, a, input, select, textarea, label, [role="button"], .studio-card'
        )
      );
      setHovering(isInteractive);
    }

    function onMouseDown() {
      setClicking(true);
    }

    function onMouseUp() {
      setClicking(false);
    }

    function onMouseLeave() {
      setVisible(false);
    }

    function animateRing() {
      ringPos.x += (target.x - ringPos.x) * 0.19;
      ringPos.y += (target.y - ringPos.y) * 0.19;

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0)`;
      }
      rafId = requestAnimationFrame(animateRing);
    }

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    document.addEventListener('mouseleave', onMouseLeave);
    rafId = requestAnimationFrame(animateRing);

    return () => {
      document.documentElement.classList.remove('custom-cursor-ready');
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[9999] overflow-hidden transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden="true"
    >
      {/* Outer Trailing Architectural Reticle */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -ml-5 -mt-5 flex h-10 w-10 items-center justify-center will-change-transform"
      >
        <div
          className={`relative flex items-center justify-center rounded-full border transition-all duration-200 ease-out ${
            clicking
              ? 'h-7 w-7 scale-90 border-[#E5C17B] bg-[#C5A059]/25'
              : hovering
                ? 'h-12 w-12 rotate-45 border-[#C5A059] bg-[#C5A059]/15 shadow-[0_0_20px_rgba(197,160,89,0.4)]'
                : 'h-9 w-9 border-[#C5A059]/75 bg-transparent'
          }`}
        >
          {/* Architectural Reticle Ticks */}
          <span className="absolute -top-1 left-1/2 h-1.5 w-[1px] -translate-x-1/2 bg-[#C5A059]" />
          <span className="absolute -bottom-1 left-1/2 h-1.5 w-[1px] -translate-x-1/2 bg-[#C5A059]" />
          <span className="absolute top-1/2 -left-1 h-[1px] w-1.5 -translate-y-1/2 bg-[#C5A059]" />
          <span className="absolute top-1/2 -right-1 h-[1px] w-1.5 -translate-y-1/2 bg-[#C5A059]" />
        </div>
      </div>

      {/* Inner Precision Golden Diamond */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 -ml-1.5 -mt-1.5 h-3 w-3 will-change-transform"
      >
        <div
          className={`h-full w-full rotate-45 bg-[#E5C17B] shadow-[0_0_10px_rgba(229,193,123,0.9)] ring-1 ring-[#0A0E17]/60 transition-transform duration-150 ${
            clicking ? 'scale-75' : hovering ? 'scale-125' : 'scale-90'
          }`}
        />
      </div>
    </div>
  );
}
