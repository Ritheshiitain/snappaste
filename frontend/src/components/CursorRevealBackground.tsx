import React, { useEffect, useRef, useState } from 'react';

interface CursorRevealBackgroundProps {
  baseImage: string;
  revealImage: string;
}

function lerp(start: number, end: number, factor: number) {
  return start + (end - start) * factor;
}

export const CursorRevealBackground: React.FC<CursorRevealBackgroundProps> = ({
  baseImage,
  revealImage,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const targetPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const currentPos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const [maskStyle, setMaskStyle] = useState<React.CSSProperties>({});
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      targetPos.current = { x: e.clientX, y: e.clientY };
      if (!isHovered) setIsHovered(true);
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        targetPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        if (!isHovered) setIsHovered(true);
      }
    };

    const handleMouseLeave = () => {
      setIsHovered(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    let animId: number;

    const updateLoop = () => {
      // Lerp for smooth fluid motion
      currentPos.current.x = lerp(currentPos.current.x, targetPos.current.x, 0.12);
      currentPos.current.y = lerp(currentPos.current.y, targetPos.current.y, 0.12);

      const x = Math.round(currentPos.current.x);
      const y = Math.round(currentPos.current.y);
      const radius = isHovered ? 280 : 0;

      const maskString = `radial-gradient(circle ${radius}px at ${x}px ${y}px, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.6) 50%, rgba(0, 0, 0, 0) 100%)`;

      setMaskStyle({
        WebkitMaskImage: maskString,
        maskImage: maskString,
        transition: isHovered ? 'none' : 'mask-image 0.5s ease-out, -webkit-mask-image 0.5s ease-out',
      });

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isHovered]);

  return (
    <div ref={containerRef} className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Base Image (/browse-bg.jpg) */}
      <img
        src={baseImage}
        alt="Base Background"
        className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.92] contrast-[1.1] scale-105"
      />

      {/* Reveal Image (333.png / browse-reveal.png) with Smooth Dynamic Spotlight Mask */}
      <div
        className="absolute inset-0 w-full h-full transition-opacity duration-300"
        style={maskStyle}
      >
        <img
          src={revealImage}
          alt="Reveal Background"
          className="w-full h-full object-cover object-center filter brightness-[1.05] contrast-[1.15] scale-105"
        />
      </div>

      {/* Glow highlight ring around cursor */}
      <div
        className="absolute w-[400px] h-[400px] rounded-full pointer-events-none blur-2xl transition-opacity duration-300"
        style={{
          left: `${currentPos.current.x - 200}px`,
          top: `${currentPos.current.y - 200}px`,
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(56, 189, 248, 0.15) 50%, transparent 70%)',
          opacity: isHovered ? 1 : 0,
        }}
      />

      {/* Ambient Gradient Overlay for Text Legibility */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/50" />
    </div>
  );
};

export default CursorRevealBackground;
