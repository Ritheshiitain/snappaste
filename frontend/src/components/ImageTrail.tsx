import React, { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import './ImageTrail.css';

function lerp(a: number, b: number, n: number) {
  return (1 - n) * a + n * b;
}

function getLocalPointerPos(e: MouseEvent | TouchEvent, rect: DOMRect) {
  let clientX = 0, clientY = 0;
  if ('touches' in e && e.touches.length > 0) {
    clientX = e.touches[0].clientX;
    clientY = e.touches[0].clientY;
  } else if ('clientX' in e) {
    clientX = e.clientX;
    clientY = e.clientY;
  }
  return {
    x: clientX - rect.left,
    y: clientY - rect.top,
    absX: Math.round(clientX),
    absY: Math.round(clientY),
  };
}

function getMouseDistance(p1: { x: number; y: number }, p2: { x: number; y: number }) {
  const dx = p1.x - p2.x;
  const dy = p1.y - p2.y;
  return Math.hypot(dx, dy);
}

export interface TrailItemData {
  id?: string;
  title?: string;
  language?: string;
  snippet?: string;
  image?: string;
  views?: number;
}

export interface ImageTrailProps {
  items: (string | TrailItemData)[];
  variant?: number;
  threshold?: number;
  duration?: number; // seconds to stay visible before fading out
  showConnectingLines?: boolean;
  className?: string;
}

interface ActivePoint {
  id: number;
  x: number;
  y: number;
  absX: number;
  absY: number;
}

export const ImageTrail: React.FC<ImageTrailProps> = ({
  items = [],
  variant = 1,
  threshold = 70,
  duration = 2.5,
  showConnectingLines = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [activeLines, setActiveLines] = useState<{ x1: number; y1: number; x2: number; y2: number; label: string; id: string }[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || items.length === 0) return;

    const imgElements = Array.from(container.querySelectorAll<HTMLElement>('.content__img'));
    if (imgElements.length === 0) return;

    let imagesTotal = imgElements.length;
    let imgPosition = 0;
    let zIndexVal = 1;
    let lastMousePos = { x: 0, y: 0 };
    let cacheMousePos = { x: 0, y: 0 };
    let mousePos = { x: 0, y: 0, absX: 0, absY: 0 };
    let activePoints: ActivePoint[] = [];
    let pointCounter = 0;

    const getRects = () => imgElements.map(el => el.getBoundingClientRect());
    let rects = getRects();

    const handlePointerMove = (ev: MouseEvent | TouchEvent) => {
      const rect = container.getBoundingClientRect();
      mousePos = getLocalPointerPos(ev, rect);
    };

    container.addEventListener('mousemove', handlePointerMove as any);
    container.addEventListener('touchmove', handlePointerMove as any);

    const updateLines = () => {
      if (!showConnectingLines) return;
      const lines = [];
      for (let i = 0; i < activePoints.length - 1; i++) {
        const p1 = activePoints[i];
        const p2 = activePoints[i + 1];
        lines.push({
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          label: `${p2.absX} ${p2.absY}`,
          id: `${p1.id}-${p2.id}`,
        });
      }
      setActiveLines(lines);
    };

    const showNextImage = () => {
      ++zIndexVal;
      imgPosition = imgPosition < imagesTotal - 1 ? imgPosition + 1 : 0;
      const el = imgElements[imgPosition];
      if (!el) return;

      const rect = rects[imgPosition] || { width: 220, height: 140 };
      const targetX = mousePos.x - rect.width / 2;
      const targetY = mousePos.y - rect.height / 2;
      const pId = ++pointCounter;

      const point: ActivePoint = {
        id: pId,
        x: mousePos.x,
        y: mousePos.y,
        absX: mousePos.absX,
        absY: mousePos.absY,
      };

      activePoints.push(point);
      if (activePoints.length > 6) {
        activePoints.shift();
      }
      updateLines();

      gsap.killTweensOf(el);

      const tl = gsap.timeline({
        onComplete: () => {
          activePoints = activePoints.filter(p => p.id !== pId);
          updateLines();
        },
      });

      // Variant 1 & customizable duration trail
      if (variant === 1) {
        tl.fromTo(
          el,
          {
            opacity: 1,
            scale: 0.8,
            zIndex: zIndexVal,
            x: cacheMousePos.x - rect.width / 2,
            y: cacheMousePos.y - rect.height / 2,
          },
          {
            duration: 0.4,
            ease: 'power2.out',
            scale: 1,
            x: targetX,
            y: targetY,
          },
          0
        ).to(
          el,
          {
            duration: 0.6,
            ease: 'power3.in',
            opacity: 0,
            scale: 0.4,
          },
          duration
        );
      } else {
        // Multi-variant spring effect
        tl.fromTo(
          el,
          {
            opacity: 1,
            scale: 0.2,
            rotation: gsap.utils.random(-12, 12),
            zIndex: zIndexVal,
            x: cacheMousePos.x - rect.width / 2,
            y: cacheMousePos.y - rect.height / 2,
          },
          {
            duration: 0.5,
            ease: 'back.out(1.7)',
            scale: 1,
            x: targetX,
            y: targetY,
          },
          0
        ).to(
          el,
          {
            duration: 0.6,
            ease: 'power3.inOut',
            opacity: 0,
            scale: 0.3,
            y: `+=${gsap.utils.random(-40, 40)}`,
          },
          duration
        );
      }
    };

    let animId: number;
    const render = () => {
      const distance = getMouseDistance(mousePos, lastMousePos);
      cacheMousePos.x = lerp(cacheMousePos.x, mousePos.x, 0.15);
      cacheMousePos.y = lerp(cacheMousePos.y, mousePos.y, 0.15);

      if (distance > threshold) {
        showNextImage();
        lastMousePos = { x: mousePos.x, y: mousePos.y };
      }

      animId = requestAnimationFrame(render);
    };

    const initRender = (ev: MouseEvent | TouchEvent) => {
      const rect = container.getBoundingClientRect();
      mousePos = getLocalPointerPos(ev, rect);
      cacheMousePos = { x: mousePos.x, y: mousePos.y };
      lastMousePos = { x: mousePos.x, y: mousePos.y };
      rects = getRects();
      render();

      container.removeEventListener('mousemove', initRender as any);
      container.removeEventListener('touchmove', initRender as any);
    };

    container.addEventListener('mousemove', initRender as any);
    container.addEventListener('touchmove', initRender as any);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousemove', handlePointerMove as any);
      container.removeEventListener('touchmove', handlePointerMove as any);
      container.removeEventListener('mousemove', initRender as any);
      container.removeEventListener('touchmove', initRender as any);
    };
  }, [items, variant, threshold, duration, showConnectingLines]);

  return (
    <div ref={containerRef} className={`content ${className}`}>
      {/* SVG Connecting Lines & Distance Labels */}
      {showConnectingLines && (
        <svg className="content__svg-overlay">
          {activeLines.map(line => (
            <g key={line.id}>
              <line
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke="#10b981"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                opacity="0.75"
              />
              <circle cx={line.x2} cy={line.y2} r="4" fill="#10b981" />
              <text
                x={line.x2 + 8}
                y={line.y2 - 6}
                fill="#34d399"
                fontSize="11"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {line.label}
              </text>
            </g>
          ))}
        </svg>
      )}

      {/* Render Trail Cards / Images */}
      {items.map((item, i) => {
        const isString = typeof item === 'string';
        const data: TrailItemData = isString ? { image: item } : item;

        return (
          <div className="content__img" key={i}>
            {data.image ? (
              <div
                className="content__img-inner"
                style={{ backgroundImage: `url(${data.image})` }}
              />
            ) : (
              <div className="content__img-inner text-white">
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-heading text-xs font-bold text-emerald-400 truncate">
                    {data.title || 'Snippet'}
                  </span>
                  {data.language && (
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      {data.language}
                    </span>
                  )}
                </div>
                <div className="bg-slate-950/70 border border-white/10 rounded p-1.5 overflow-hidden my-1">
                  <pre className="font-mono text-[10px] text-slate-300 line-clamp-2 whitespace-pre-wrap leading-tight">
                    {data.snippet || '// paste content'}
                  </pre>
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
                  <span>{data.views || 1} views</span>
                  <span className="text-emerald-400">#trail-{i + 1}</span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ImageTrail;
