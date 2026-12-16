import React, { useEffect, useRef, useState } from 'react';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, select, textarea, label, summary';

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const ringTrackRef = useRef<HTMLDivElement>(null);
  const ringVisualRef = useRef<HTMLDivElement>(null);
  const dotTrackRef = useRef<HTMLDivElement>(null);
  const dotVisualRef = useRef<HTMLDivElement>(null);

  const target = useRef({ x: 0, y: 0 });
  const ringPos = useRef({ x: 0, y: 0 });
  const initialized = useRef(false);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const hoverCapable = window.matchMedia('(hover: hover)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktopViewport = window.matchMedia('(min-width: 768px)').matches;
    if (!finePointer || !hoverCapable || reducedMotion || !isDesktopViewport) {
      document.documentElement.classList.remove('has-custom-cursor');
      return;
    }

    setEnabled(true);

    let isHovering = false;
    let isPressed = false;
    let isVisible = false;

    const syncVisuals = () => {
      if (rootRef.current) {
        rootRef.current.style.opacity = isVisible ? '1' : '0';
      }
      if (ringVisualRef.current) {
        const scale = isPressed ? 0.85 : isHovering ? 1.25 : 1;
        ringVisualRef.current.style.transform = `translate(-50%, -50%) scale(${scale})`;
        ringVisualRef.current.style.borderColor = isHovering
          ? 'rgba(234, 237, 229, 0.72)'
          : 'rgba(234, 237, 229, 0.45)';
        ringVisualRef.current.style.backgroundColor = isHovering
          ? 'rgba(234, 237, 229, 0.06)'
          : 'transparent';
      }
      if (dotVisualRef.current) {
        const dotScale = isPressed ? 0.8 : isHovering ? 1.15 : 1;
        dotVisualRef.current.style.transform = `translate(-50%, -50%) scale(${dotScale})`;
      }
    };

    const handleMove = (e: MouseEvent) => {
      document.documentElement.classList.add('has-custom-cursor');
      const { clientX, clientY } = e;
      target.current.x = clientX;
      target.current.y = clientY;

      if (!initialized.current) {
        ringPos.current.x = clientX;
        ringPos.current.y = clientY;
        initialized.current = true;
      }

      if (dotTrackRef.current) {
        dotTrackRef.current.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;
      }

      const el = e.target as HTMLElement | null;
      const nextHover = Boolean(el?.closest(INTERACTIVE_SELECTOR));
      if (nextHover !== isHovering || !isVisible) {
        isHovering = nextHover;
        isVisible = true;
        syncVisuals();
      }
    };

    const handleLeave = () => {
      document.documentElement.classList.remove('has-custom-cursor');
      isVisible = false;
      isHovering = false;
      isPressed = false;
      syncVisuals();
    };

    const handleEnter = () => {
      if (initialized.current) {
        isVisible = true;
        syncVisuals();
      }
    };

    const handleDown = () => {
      isPressed = true;
      syncVisuals();
    };

    const handleUp = () => {
      isPressed = false;
      syncVisuals();
    };

    let lastTime = performance.now();
    const animate = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (initialized.current) {
        const factor = 1 - Math.exp(-16 * dt);
        ringPos.current.x += (target.current.x - ringPos.current.x) * factor;
        ringPos.current.y += (target.current.y - ringPos.current.y) * factor;

        if (ringTrackRef.current) {
          ringTrackRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0)`;
        }
      }

      rafId.current = window.requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    document.addEventListener('mouseenter', handleEnter);
    window.addEventListener('mousedown', handleDown, { passive: true });
    window.addEventListener('mouseup', handleUp, { passive: true });
    rafId.current = window.requestAnimationFrame(animate);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      document.removeEventListener('mouseenter', handleEnter);
      window.removeEventListener('mousedown', handleDown);
      window.removeEventListener('mouseup', handleUp);
      if (rafId.current !== null) {
        window.cancelAnimationFrame(rafId.current);
      }
    };
  }, []);

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-[9999] transition-opacity duration-150"
    >
      {/* Outer ring */}
      <div
        ref={ringTrackRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <div
          ref={ringVisualRef}
          style={{ transform: 'translate(-50%, -50%) scale(1)' }}
          className="h-9 w-9 rounded-full border border-sv-offwhite/45 transition-[transform,border-color,background-color] duration-150 ease-out will-change-transform"
        />
      </div>

      {/* Center dot */}
      <div
        ref={dotTrackRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <div
          ref={dotVisualRef}
          style={{ transform: 'translate(-50%, -50%) scale(1)' }}
          className="h-2.5 w-2.5 rounded-full bg-[#C26B3E] transition-transform duration-100 ease-out will-change-transform"
        />
      </div>
    </div>
  );
}
