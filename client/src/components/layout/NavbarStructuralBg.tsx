import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface NavbarStructuralBgProps {
  isScrolled?: boolean;
}

export const NavbarStructuralBg: React.FC<NavbarStructuralBgProps> = ({ isScrolled = false }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Parallax motion values (normalized -1 to 1)
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Smooth springs for fluid, physics-based movement without jitter
  const smoothX = useSpring(rawX, { damping: 28, stiffness: 90 });
  const smoothY = useSpring(rawY, { damping: 28, stiffness: 90 });

  // Multi-depth parallax offsets
  // Deep layer (grid): very subtle shift
  const gridX = useTransform(smoothX, [-1, 1], [-4, 4]);
  const gridY = useTransform(smoothY, [-1, 1], [-2, 2]);

  // Mid layer (structural lines & geometry): medium shift
  const linesX = useTransform(smoothX, [-1, 1], [-8, 8]);
  const linesY = useTransform(smoothY, [-1, 1], [-4, 4]);

  // Cursor ambient aura: follows mouse with gentle boundary clamp
  const auraX = useTransform(smoothX, [-1, 1], ['15%', '85%']);
  const auraY = useTransform(smoothY, [-1, 1], ['20%', '80%']);

  useEffect(() => {
    // Check reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleMediaChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handleMediaChange);

    // Mouse listener on parent header
    const parentHeader = containerRef.current?.closest('header');
    if (!parentHeader) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (mediaQuery.matches) return;
      const rect = parentHeader.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      rawX.set(Math.max(-1, Math.min(1, x)));
      rawY.set(Math.max(-1, Math.min(1, y)));
    };

    const handleMouseLeave = () => {
      rawX.set(0);
      rawY.set(0);
    };

    parentHeader.addEventListener('mousemove', handleMouseMove, { passive: true });
    parentHeader.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      parentHeader.removeEventListener('mousemove', handleMouseMove);
      parentHeader.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [rawX, rawY]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden z-0 select-none"
    >
      {/* ── Subsurface Architectural Grid ── */}
      <motion.div
        style={{
          x: prefersReducedMotion ? 0 : gridX,
          y: prefersReducedMotion ? 0 : gridY,
        }}
        className={`absolute -inset-x-8 -inset-y-4 transition-opacity duration-500 ${
          isScrolled ? 'opacity-35 dark:opacity-20' : 'opacity-50 dark:opacity-30'
        }`}
      >
        <svg
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          style={{
            maskImage:
              'radial-gradient(ellipse 70% 90% at 20% 50%, black 20%, rgba(0,0,0,0.5) 60%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 70% 90% at 20% 50%, black 20%, rgba(0,0,0,0.5) 60%, transparent 100%)',
          }}
        >
          <defs>
            {/* Fine architectural 24px grid pattern */}
            <pattern id="cc-nav-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.75"
                className="text-cc-primary/[0.07] dark:text-white/[0.05]"
              />
              {/* Subtle intersection cross-dot */}
              <circle
                cx="0"
                cy="0"
                r="1"
                fill="currentColor"
                className="text-cc-accent/[0.22] dark:text-cc-accent/[0.3]"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cc-nav-grid)" />
        </svg>
      </motion.div>

      {/* ── Precision Structural Linework & Code Vector Traces ── */}
      <motion.div
        style={{
          x: prefersReducedMotion ? 0 : linesX,
          y: prefersReducedMotion ? 0 : linesY,
        }}
        className="absolute inset-0 hidden sm:block"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Horizontal fade gradient for structural rails */}
            <linearGradient id="cc-rail-fade" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="6%" stopColor="currentColor" stopOpacity="0.4" />
              <stop offset="35%" stopColor="currentColor" stopOpacity="0.3" />
              <stop offset="70%" stopColor="currentColor" stopOpacity="0.08" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>

            {/* Accent trace gradient */}
            <linearGradient id="cc-accent-trace" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#C87941" stopOpacity="0" />
              <stop offset="18%" stopColor="#C87941" stopOpacity="0.45" />
              <stop offset="38%" stopColor="#C87941" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#C87941" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Top subtle engineering rail with tick marks */}
          <line
            x1="40"
            y1="12"
            x2="1400"
            y2="12"
            stroke="url(#cc-rail-fade)"
            strokeWidth="0.75"
            strokeDasharray="4 8"
            className="text-cc-primary dark:text-white"
          />

          {/* Primary structural baseline running beneath logo area */}
          <path
            d="M 60 48 L 180 48 L 220 32 L 360 32 L 390 48 L 720 48"
            stroke="url(#cc-accent-trace)"
            strokeWidth="1"
            strokeLinecap="round"
          />

          {/* Secondary structural branch */}
          <path
            d="M 140 20 L 195 20 L 230 34 L 460 34"
            stroke="url(#cc-rail-fade)"
            strokeWidth="0.75"
            strokeDasharray="2 4"
            className="text-cc-muted dark:text-gray-400"
          />

          {/* Micro coordinate crosshairs near logo region */}
          {/* Logo anchor crosshair 1 */}
          <g className="text-cc-primary/30 dark:text-white/20">
            <line x1="88" y1="44" x2="88" y2="52" stroke="currentColor" strokeWidth="0.75" />
            <line x1="84" y1="48" x2="92" y2="48" stroke="currentColor" strokeWidth="0.75" />
          </g>

          {/* Logo anchor crosshair 2 */}
          <g className="text-cc-primary/30 dark:text-white/20">
            <line x1="220" y1="28" x2="220" y2="36" stroke="currentColor" strokeWidth="0.75" />
            <line x1="216" y1="32" x2="224" y2="32" stroke="currentColor" strokeWidth="0.75" />
          </g>

          {/* Navigation separator tick */}
          <g className="text-cc-primary/20 dark:text-white/15">
            <line x1="390" y1="44" x2="390" y2="52" stroke="currentColor" strokeWidth="0.75" />
            <line x1="386" y1="48" x2="394" y2="48" stroke="currentColor" strokeWidth="0.75" />
          </g>

          {/* Minimal code alignment brackets [ + ] */}
          <path
            d="M 500 28 L 496 28 L 496 36 L 500 36"
            stroke="currentColor"
            strokeWidth="0.75"
            className="text-cc-primary/20 dark:text-white/15"
          />
          <circle cx="504" cy="32" r="1" className="fill-cc-accent/50" />
          <path
            d="M 508 28 L 512 28 L 512 36 L 508 36"
            stroke="currentColor"
            strokeWidth="0.75"
            className="text-cc-primary/20 dark:text-white/15"
          />
        </svg>
      </motion.div>

      {/* ── Ambient Pulsing Micro-Nodes (Living Structural Points) ── */}
      <div className="absolute inset-0 hidden sm:block">
        {/* Node 1: Near CodeCraft logo corner */}
        <div className="absolute left-[13.5%] top-[68%] -translate-x-1/2 -translate-y-1/2">
          <span className="relative flex h-2 w-2">
            {!prefersReducedMotion && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cc-accent opacity-40 duration-1000" />
            )}
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cc-accent/60 dark:bg-cc-accent/80 ring-2 ring-cc-bg dark:ring-cc-surface" />
          </span>
        </div>

        {/* Node 2: Structural branch intersection */}
        <div className="absolute left-[26.5%] top-[45%] -translate-x-1/2 -translate-y-1/2">
          <span className="relative flex h-1.5 w-1.5">
            {!prefersReducedMotion && (
              <span
                className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cc-primary dark:bg-white opacity-25"
                style={{ animationDuration: '4s', animationDelay: '1.2s' }}
              />
            )}
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cc-primary/40 dark:bg-white/40" />
          </span>
        </div>

        {/* Node 3: Subtle right bridge point */}
        <div className="absolute left-[48%] top-[45%] -translate-x-1/2 -translate-y-1/2 opacity-70">
          <span className="inline-flex rounded-full h-1 w-1 bg-cc-accent/50" />
        </div>
      </div>

      {/* ── Ultra-Subtle Ambient Cursor Refraction Aura ── */}
      {!prefersReducedMotion && (
        <motion.div
          style={{
            left: auraX,
            top: auraY,
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 w-64 h-32 rounded-full pointer-events-none opacity-30 dark:opacity-20 blur-2xl transition-opacity duration-300"
          initial={false}
        >
          <div className="w-full h-full rounded-full bg-gradient-to-r from-cc-accent/15 via-cc-primary/10 to-transparent" />
        </motion.div>
      )}

      {/* ── Bottom Edge Technical Boundary Line ── */}
      <div className="absolute bottom-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-cc-border/60 dark:via-white/10 to-transparent" />
    </div>
  );
};
