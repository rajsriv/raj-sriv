import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import type { ProfileData } from '../data/githubData';

interface AbstractFooterProps {
  profile: ProfileData;
}

type StickerKind = 'pill' | 'starburst' | 'peel' | 'scallop';

interface StickerConfig {
  id: string;
  kind: StickerKind;
  label?: string;
  href?: string;
  copyText?: string;
  /** Initial position as percentage of the stage container (x%, y%) */
  initX: number;
  initY: number;
  rotate: number;
  zBase: number;
  mass: number;
}

const STICKER_CONFIGS: StickerConfig[] = [
  {
    id: 'stamp-arch',
    kind: 'starburst',
    initX: 19,
    initY: 34,
    rotate: -12,
    zBase: 2,
    mass: 1.15,
  },
  {
    id: 'pill-linkedin',
    kind: 'pill',
    label: 'LINKEDIN',
    href: 'https://www.linkedin.com/in/raj-sriv2005',
    initX: 18,
    initY: 72,
    rotate: -11,
    zBase: 5,
    mass: 1.0,
  },
  {
    id: 'pill-github',
    kind: 'pill',
    label: 'GITHUB',
    href: 'https://github.com/rajsriv',
    initX: 39,
    initY: 22,
    rotate: -15,
    zBase: 4,
    mass: 0.95,
  },
  {
    id: 'stamp-code',
    kind: 'peel',
    initX: 37,
    initY: 66,
    rotate: 8,
    zBase: 6,
    mass: 1.15,
  },
  {
    id: 'pill-opennotes',
    kind: 'pill',
    label: 'OPENNOTES',
    href: 'https://github.com/rajsriv/OpenNotes',
    initX: 54,
    initY: 46,
    rotate: 8,
    zBase: 3,
    mass: 1.1,
  },
  {
    id: 'pill-winget',
    kind: 'pill',
    label: 'WINGET',
    copyText: 'winget install --id rajsriv.WINbar',
    initX: 62,
    initY: 22,
    rotate: 14,
    zBase: 4,
    mass: 0.95,
  },
  {
    id: 'pill-email',
    kind: 'pill',
    label: 'EMAIL',
    copyText: 'raj2005sriv@gmail.com',
    initX: 58,
    initY: 74,
    rotate: -13,
    zBase: 5,
    mass: 0.9,
  },
  {
    id: 'stamp-heart',
    kind: 'scallop',
    initX: 79,
    initY: 54,
    rotate: 11,
    zBase: 4,
    mass: 1.15,
  },
];

interface PhysicsBody {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number; // degrees
  angVel: number; // deg/s
  halfW: number;
  halfH: number;
  isPill: boolean;
  mass: number;
}

interface SubCircle {
  x: number;
  y: number;
  r: number;
}

function getBodyCircles(body: PhysicsBody): SubCircle[] {
  if (!body.isPill) {
    // Round / starburst / scallop badges modeled as a single crisp circle
    return [{ x: body.x, y: body.y, r: Math.max(20, Math.min(body.halfW, body.halfH) * 0.9) }];
  }
  // Capsule pill approximated with 3 overlapping circles along its rotated major axis
  const r = Math.max(12, body.halfH * 0.94);
  const spread = Math.max(0, body.halfW - r);
  const rad = (body.angle * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  return [
    { x: body.x - ux * spread, y: body.y - uy * spread, r },
    { x: body.x, y: body.y, r },
    { x: body.x + ux * spread, y: body.y + uy * spread, r },
  ];
}

function buildStarburstPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  points: number
): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
}

function buildScallopPath(
  cx: number,
  cy: number,
  baseR: number,
  amp: number,
  lobes: number
): string {
  const steps = 120;
  const pts: string[] = [];
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = baseR + Math.sin(a * lobes) * amp;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join(' L')} Z`;
}

const STARBURST_PATH = buildStarburstPath(70, 70, 67, 57, 22);
const SCALLOP_PATH = buildScallopPath(70, 70, 61, 5.5, 11);

function DragRingBadge({
  idSuffix,
  bgShape,
  centerIcon,
  showPeel = false,
}: {
  idSuffix: string;
  bgShape: 'starburst' | 'peel' | 'scallop';
  centerIcon: 'terminal' | 'arch' | 'spark';
  showPeel?: boolean;
}) {
  const pathId = `drag-ring-${idSuffix}`;

  return (
    <svg
      viewBox="0 0 140 140"
      className="w-[92px] h-[92px] sm:w-[122px] sm:h-[122px] md:w-[138px] md:h-[138px] drop-shadow-[0_14px_24px_rgba(0,0,0,0.42)] select-none"
      aria-hidden="true"
    >
      <defs>
        <path
          id={pathId}
          d="M 70,70 m -43,0 a 43,43 0 1,1 86,0 a 43,43 0 1,1 -86,0"
        />
      </defs>

      {bgShape === 'starburst' && (
        <path d={STARBURST_PATH} fill="#F7F6F2" stroke="#181818" strokeWidth="1" />
      )}
      {bgShape === 'scallop' && (
        <path d={SCALLOP_PATH} fill="#F7F6F2" stroke="#181818" strokeWidth="1" />
      )}
      {bgShape === 'peel' && (
        <g>
          <path
            d="M70,8 A62,62 0 1,0 130,84 L84,130 Z"
            fill="#F7F6F2"
            stroke="#181818"
            strokeWidth="1"
          />
          {showPeel && (
            <g>
              <path
                d="M126,86 L86,126 L91,92 C93,88 96,86 100,86 Z"
                fill="rgba(0,0,0,0.18)"
              />
              <path
                d="M130,84 C112,86 98,90 92,98 C86,106 84,118 84,130 L130,84 Z"
                fill="#FFFFFF"
                stroke="#D4D2CC"
                strokeWidth="1.2"
              />
            </g>
          )}
        </g>
      )}

      <circle cx="70" cy="70" r="52" fill="none" stroke="#1E1E1E" strokeWidth="1" />
      <circle cx="70" cy="70" r="34" fill="none" stroke="#1E1E1E" strokeWidth="0.9" />

      <text
        fill="#1E1E1E"
        fontSize="8.8"
        fontWeight="500"
        fontFamily="Plus Jakarta Sans, sans-serif"
        letterSpacing="0.5px"
      >
        <textPath href={`#${pathId}`} startOffset="0%">
          Drag me  ✦  Drag me  ✦  Drag me  ✦  Drag me  ✦
        </textPath>
      </text>

      {centerIcon === 'terminal' && (
        <g transform="translate(46, 48)">
          <rect
            x="2"
            y="6"
            width="44"
            height="34"
            rx="6"
            fill="#E8EEF8"
            stroke="#181818"
            strokeWidth="2.2"
          />
          <line x1="2" y1="15" x2="46" y2="15" stroke="#181818" strokeWidth="1.8" />
          <circle cx="9" cy="10.5" r="1.5" fill="#181818" />
          <circle cx="14.5" cy="10.5" r="1.5" fill="#181818" />
          <path
            d="M12,23 L19,28 L12,33"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="23"
            y1="33"
            x2="34"
            y2="33"
            stroke="#181818"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      )}

      {centerIcon === 'arch' && (
        <g transform="translate(45, 45)">
          <path
            d="M25,6 L43,43 C37,39 32,37 25,37 C18,37 13,39 7,43 Z"
            fill="#F4D58D"
            stroke="#181818"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M25,21 C29,28 31,32 31,36 C28,34 22,34 19,36 C19,32 21,28 25,21 Z"
            fill="#181818"
          />
          <path d="M20,16 L16,13" stroke="#181818" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M30,16 L34,13" stroke="#181818" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {centerIcon === 'spark' && (
        <g transform="translate(45, 44)">
          <path
            d="M25,45 C12,35 7,26 7,17 C7,10 12,5 18,5 C22,5 25,8 25,11 C25,8 28,5 32,5 C38,5 43,10 43,17 C43,26 38,35 25,45 Z"
            fill="#F0646F"
            stroke="#181818"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M28,12 L19,25 L26,25 L22,37 L33,22 L26,22 Z"
            fill="#FFE066"
            stroke="#181818"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </g>
      )}
    </svg>
  );
}

export function AbstractFooter({ profile }: AbstractFooterProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const elRefs = useRef<Record<string, HTMLElement | null>>({});
  const bodiesRef = useRef<PhysicsBody[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const topZRef = useRef<number>(12);
  const didDragRef = useRef(false);
  const physicsReadyRef = useRef(false);

  const dragRef = useRef<{
    id: string;
    grabOffsetX: number;
    grabOffsetY: number;
    targetX: number;
    targetY: number;
    startClientX: number;
    startClientY: number;
    moved: boolean;
  } | null>(null);

  const [activeId, setActiveId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [prefersReduced, setPrefersReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setPrefersReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const paintBody = useCallback((body: PhysicsBody, isDragged: boolean) => {
    const el = elRefs.current[body.id];
    if (!el) return;
    const scale = isDragged ? 1.05 : 1;
    el.style.transform = `translate3d(${body.x.toFixed(2)}px, ${body.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${body.angle.toFixed(2)}deg) scale(${scale})`;
  }, []);

  // Measure DOM boxes and initialize physics coordinates matching initX%/initY%
  const initBodies = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (sw <= 0 || sh <= 0) return;

    const prevMap = new Map(bodiesRef.current.map((b) => [b.id, b]));
    const next: PhysicsBody[] = STICKER_CONFIGS.map((cfg) => {
      const el = elRefs.current[cfg.id];
      const w = el ? el.offsetWidth : cfg.kind === 'pill' ? 140 : 120;
      const h = el ? el.offsetHeight : cfg.kind === 'pill' ? 52 : 120;
      const halfW = w * 0.5;
      const halfH = h * 0.5;
      const prev = prevMap.get(cfg.id);

      const x = prev
        ? Math.max(halfW * 0.7, Math.min(sw - halfW * 0.7, prev.x))
        : (cfg.initX / 100) * sw;
      const y = prev
        ? Math.max(halfH * 0.7, Math.min(sh - halfH * 0.7, prev.y))
        : (cfg.initY / 100) * sh;

      return {
        id: cfg.id,
        x,
        y,
        vx: prev ? prev.vx : 0,
        vy: prev ? prev.vy : 0,
        angle: prev ? prev.angle : cfg.rotate,
        angVel: prev ? prev.angVel : 0,
        halfW,
        halfH,
        isPill: cfg.kind === 'pill',
        mass: cfg.mass,
      };
    });

    bodiesRef.current = next;
    for (const body of next) {
      paintBody(body, dragRef.current?.id === body.id);
    }
  }, [paintBody]);

  useLayoutEffect(() => {
    initBodies();
    const stage = stageRef.current;
    if (!stage) return;
    const ro = new ResizeObserver(() => initBodies());
    ro.observe(stage);
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [initBodies]);

  const stepPhysics = useCallback(
    (now: number) => {
      const stage = stageRef.current;
      if (!stage) {
        rafRef.current = null;
        return;
      }

      const sw = stage.clientWidth;
      const sh = stage.clientHeight;
      const rawDt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      const dt = Math.max(0.001, Math.min(rawDt, 0.032));

      const bodies = bodiesRef.current;
      const drag = dragRef.current;
      const substeps = 4;
      const subDt = dt / substeps;
      const restitution = 0.38;
      const linearDamp = Math.pow(0.045, subDt);
      const angularDamp = Math.pow(0.03, subDt);

      for (let step = 0; step < substeps; step++) {
        // 1. Move dragged body tightly to pointer & integrate free bodies
        for (const b of bodies) {
          if (drag && b.id === drag.id) {
            const dx = drag.targetX - b.x;
            const dy = drag.targetY - b.y;
            const invDt = 1 / subDt;
            b.vx = Math.max(-1800, Math.min(1800, dx * invDt * 0.45 + b.vx * 0.55));
            b.vy = Math.max(-1800, Math.min(1800, dy * invDt * 0.45 + b.vy * 0.55));
            b.x = drag.targetX;
            b.y = drag.targetY;
            b.angVel *= 0.85;
          } else {
            b.x += b.vx * subDt;
            b.y += b.vy * subDt;
            b.angle += b.angVel * subDt;
            b.vx *= linearDamp;
            b.vy *= linearDamp;
            b.angVel *= angularDamp;
          }
        }

        // 2. Pairwise multi-circle capsule collision detection & impulse push
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          const circlesA = getBodyCircles(a);
          const aDragged = drag?.id === a.id;

          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            const bDragged = drag?.id === b.id;
            const circlesB = getBodyCircles(b);

            let bestOverlap = 0;
            let bestNx = 0;
            let bestNy = 0;
            let bestAx = 0;
            let bestAy = 0;
            let bestBx = 0;
            let bestBy = 0;

            for (const ca of circlesA) {
              for (const cb of circlesB) {
                const dx = cb.x - ca.x;
                const dy = cb.y - ca.y;
                const distSq = dx * dx + dy * dy;
                const minDist = ca.r + cb.r;
                if (distSq < minDist * minDist) {
                  const dist = Math.sqrt(distSq);
                  const overlap = minDist - dist;
                  if (overlap > bestOverlap) {
                    bestOverlap = overlap;
                    if (dist > 0.001) {
                      bestNx = dx / dist;
                      bestNy = dy / dist;
                    } else {
                      bestNx = 1;
                      bestNy = 0;
                    }
                    bestAx = ca.x;
                    bestAy = ca.y;
                    bestBx = cb.x;
                    bestBy = cb.y;
                  }
                }
              }
            }

            if (bestOverlap <= 0) continue;

            // Positional separation (dragged sticker acts as infinite-mass pusher)
            const invMassA = aDragged ? 0 : 1 / a.mass;
            const invMassB = bDragged ? 0 : 1 / b.mass;
            const invSum = invMassA + invMassB;
            if (invSum === 0) continue;

            const corr = bestOverlap * 0.92;
            const pushA = (corr * invMassA) / invSum;
            const pushB = (corr * invMassB) / invSum;
            a.x -= bestNx * pushA;
            a.y -= bestNy * pushA;
            b.x += bestNx * pushB;
            b.y += bestNy * pushB;

            // Relative velocity along contact normal
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * bestNx + rvy * bestNy;

            if (velAlongNormal < 0) {
              const jImp = (-(1 + restitution) * velAlongNormal) / invSum;
              const ix = jImp * bestNx;
              const iy = jImp * bestNy;
              a.vx -= ix * invMassA;
              a.vy -= iy * invMassA;
              b.vx += ix * invMassB;
              b.vy += iy * invMassB;

              // Subtle tactile spin torque when hit off-center
              const torqueScale = 0.042;
              if (!aDragged) {
                const rax = bestAx - a.x;
                const ray = bestAy - a.y;
                a.angVel -= (rax * iy - ray * ix) * invMassA * torqueScale;
              }
              if (!bDragged) {
                const rbx = bestBx - b.x;
                const rby = bestBy - b.y;
                b.angVel += (rbx * iy - rby * ix) * invMassB * torqueScale;
              }
            } else if (aDragged || bDragged) {
              // Gentle push impulse even when resting right against another sticker
              const gentlePush = 95 * Math.min(1.5, bestOverlap / 12);
              if (aDragged) {
                b.vx += bestNx * gentlePush * subDt * 18;
                b.vy += bestNy * gentlePush * subDt * 18;
              } else {
                a.vx -= bestNx * gentlePush * subDt * 18;
                a.vy -= bestNy * gentlePush * subDt * 18;
              }
            }
          }
        }

        // 3. Soft container wall containment with gentle bounce
        for (const b of bodies) {
          const padX = b.isPill ? Math.max(36, b.halfW * 0.62) : b.halfW * 0.72;
          const padY = b.isPill ? b.halfH * 0.8 : b.halfH * 0.72;

          if (b.x < padX) {
            b.x = padX;
            if (b.vx < 0) b.vx = -b.vx * 0.35;
          } else if (b.x > sw - padX) {
            b.x = sw - padX;
            if (b.vx > 0) b.vx = -b.vx * 0.35;
          }

          if (b.y < padY) {
            b.y = padY;
            if (b.vy < 0) b.vy = -b.vy * 0.35;
          } else if (b.y > sh - padY) {
            b.y = sh - padY;
            if (b.vy > 0) b.vy = -b.vy * 0.35;
          }
        }
      }

      // Paint directly to DOM refs for crisp 60fps with zero React re-renders
      let maxSpeed = 0;
      for (const b of bodies) {
        paintBody(b, drag?.id === b.id);
        const speed = Math.hypot(b.vx, b.vy) + Math.abs(b.angVel) * 0.4;
        if (speed > maxSpeed) maxSpeed = speed;
      }

      // Keep running while dragging or settling; sleep cleanly once calm
      if (drag || maxSpeed > 1.2) {
        rafRef.current = requestAnimationFrame(stepPhysics);
      } else {
        rafRef.current = null;
      }
    },
    [paintBody]
  );

  const wakePhysics = useCallback(() => {
    physicsReadyRef.current = true;
    if (rafRef.current === null) {
      lastFrameRef.current = performance.now();
      rafRef.current = requestAnimationFrame(stepPhysics);
    }
  }, [stepPhysics]);

  const flashCopied = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const handlePointerDown = (e: PointerEvent<HTMLElement>, sticker: StickerConfig) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const stage = stageRef.current;
    if (!stage) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    const stageRect = stage.getBoundingClientRect();
    const pointerX = e.clientX - stageRect.left;
    const pointerY = e.clientY - stageRect.top;

    // Ensure bodies are initialized before grabbing
    if (!bodiesRef.current.length) initBodies();
    const body = bodiesRef.current.find((b) => b.id === sticker.id);
    if (!body) return;

    const nextZ = topZRef.current + 1;
    topZRef.current = nextZ;
    const el = elRefs.current[sticker.id];
    if (el) el.style.zIndex = String(nextZ);

    setActiveId(sticker.id);
    dragRef.current = {
      id: sticker.id,
      grabOffsetX: body.x - pointerX,
      grabOffsetY: body.y - pointerY,
      targetX: body.x,
      targetY: body.y,
      startClientX: e.clientX,
      startClientY: e.clientY,
      moved: false,
    };
    wakePhysics();
  };

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const stage = stageRef.current;
    if (!drag || !stage) return;

    if (Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) > 5) {
      drag.moved = true;
    }

    const stageRect = stage.getBoundingClientRect();
    const pointerX = e.clientX - stageRect.left;
    const pointerY = e.clientY - stageRect.top;
    drag.targetX = pointerX + drag.grabOffsetX;
    drag.targetY = pointerY + drag.grabOffsetY;
    wakePhysics();
  };

  const handlePointerUp = (e: PointerEvent<HTMLElement>, sticker: StickerConfig) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== sticker.id) return;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }

    const wasMoved = drag.moved;
    didDragRef.current = wasMoved;
    dragRef.current = null;
    setActiveId(null);

    if (!wasMoved && sticker.copyText) {
      flashCopied(sticker.id, sticker.copyText);
    } else if (physicsReadyRef.current) {
      wakePhysics();
    }
  };

  return (
    <footer
      id="contact"
      className="relative bg-[#1B1B1B] text-[#F5F4F0] overflow-hidden border-t border-black/20 select-none"
    >
      {/* Top Giant Editorial Serif Marquee ("CONTACTS ✦ CONTACTS ✦") */}
      <div className="pt-8 md:pt-12 pb-3 overflow-hidden">
        <div
          className={`flex w-max items-center ${
            prefersReduced ? '' : 'animate-marquee-subtle hover:[animation-play-state:paused]'
          }`}
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center shrink-0">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="inline-flex items-center text-[clamp(4.4rem,13.2vw,11.5rem)] font-normal leading-[0.88] tracking-[-0.02em] text-[#F7F6F2] whitespace-nowrap"
                >
                  <span>CONTACTS</span>
                  <svg
                    viewBox="0 0 36 36"
                    className="mx-6 md:mx-10 w-[clamp(1.6rem,3.4vw,2.8rem)] h-[clamp(1.6rem,3.4vw,2.8rem)] text-[#F7F6F2] shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M18,1 C19.5,11 25,16.5 35,18 C25,19.5 19.5,25 18,35 C16.5,25 11,19.5 1,18 C11,16.5 16.5,11 18,1 Z"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Hairline Editorial Meta Strip */}
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 md:px-10">
        <div className="border-t border-[#F7F6F2]/25 pt-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-[10.5px] sm:text-[11.5px] tracking-[0.04em] uppercase text-[#E6E4DE]/90 leading-[1.45]">
          <p className="max-w-[30ch]">
            Open to building desktop software, interface craft &amp; open-source tools.
          </p>
          <div className="hidden sm:flex justify-center">
            <button
              type="button"
              onClick={() => flashCopied('meta-email', profile.email)}
              className="text-center hover:text-white transition-colors uppercase tracking-[0.04em] cursor-pointer"
            >
              {copiedKey === 'meta-email' ? (
                <span>Email copied ✓</span>
              ) : (
                <>
                  Just drop
                  <br />
                  me a line
                </>
              )}
            </button>
          </div>
          <p className="text-right">
            © {new Date().getFullYear()} {profile.name}
            <br />
            Raj uses Arch, btw
          </p>
        </div>
      </div>

      {/* Interactive Physics Stickers Stage overlapping Giant Watermark Email */}
      <div
        ref={stageRef}
        className="relative mx-auto w-full max-w-[1320px] h-[300px] sm:h-[350px] md:h-[390px] mt-8 sm:mt-10 px-4 flex items-end justify-center pb-3 sm:pb-4"
      >
        {/* Giant subtle serif email anchored across bottom edge */}
        <button
          type="button"
          onClick={() => flashCopied('big-email', profile.email)}
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
          className="relative z-0 w-full text-center font-normal leading-[0.86] tracking-[-0.02em] text-[#F7F6F2]/[0.32] hover:text-[#F7F6F2]/[0.58] transition-colors cursor-pointer select-text whitespace-nowrap"
          title="Click to copy email"
        >
          <span style={{ fontSize: 'clamp(1.65rem, 6.2vw, 5.45rem)' }}>
            {copiedKey === 'big-email' ? 'email copied to clipboard' : profile.email}
          </span>
        </button>

        {/* Physics-enabled Draggable Stickers Cluster */}
        {STICKER_CONFIGS.map((sticker) => {
          const isDragging = activeId === sticker.id;
          const isCopied = copiedKey === sticker.id;

          const commonStyle = {
            position: 'absolute' as const,
            left: 0,
            top: 0,
            zIndex: sticker.zBase,
            touchAction: 'none' as const,
            willChange: 'transform',
          };

          const commonClassName = `${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded-full`;

          const pillInner = (
            <div className="px-4 py-2 sm:px-7 sm:py-3.5 md:px-9 md:py-4 rounded-full bg-[#F7F6F2] text-[#141414] border border-black/10 shadow-[0_14px_28px_rgba(0,0,0,0.38)] hover:bg-white transition-colors whitespace-nowrap">
              <span className="font-display font-medium tracking-[0.04em] text-[12.5px] sm:text-[18px] md:text-[22px] leading-none">
                {isCopied ? 'COPIED ✓' : sticker.label}
              </span>
            </div>
          );

          if (sticker.kind === 'pill' && sticker.href) {
            return (
              <a
                key={sticker.id}
                ref={(node) => {
                  elRefs.current[sticker.id] = node;
                }}
                href={sticker.href}
                target="_blank"
                rel="noopener noreferrer"
                draggable={false}
                onPointerDown={(e) => handlePointerDown(e, sticker)}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => handlePointerUp(e, sticker)}
                onPointerCancel={(e) => handlePointerUp(e, sticker)}
                onClick={(e) => {
                  if (didDragRef.current) {
                    e.preventDefault();
                    didDragRef.current = false;
                  }
                }}
                style={commonStyle}
                className={commonClassName}
              >
                {pillInner}
              </a>
            );
          }

          return (
            <div
              key={sticker.id}
              ref={(node) => {
                elRefs.current[sticker.id] = node;
              }}
              onPointerDown={(e) => handlePointerDown(e, sticker)}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => handlePointerUp(e, sticker)}
              onPointerCancel={(e) => handlePointerUp(e, sticker)}
              role={sticker.kind === 'pill' ? 'button' : undefined}
              tabIndex={sticker.kind === 'pill' ? 0 : undefined}
              onKeyDown={(e) => {
                if (sticker.kind !== 'pill' || !sticker.copyText) return;
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  flashCopied(sticker.id, sticker.copyText);
                }
              }}
              style={commonStyle}
              className={commonClassName}
            >
              {sticker.kind === 'pill' ? (
                pillInner
              ) : sticker.kind === 'starburst' ? (
                <DragRingBadge
                  idSuffix={sticker.id}
                  bgShape="starburst"
                  centerIcon="arch"
                />
              ) : sticker.kind === 'peel' ? (
                <DragRingBadge
                  idSuffix={sticker.id}
                  bgShape="peel"
                  centerIcon="terminal"
                  showPeel
                />
              ) : (
                <DragRingBadge
                  idSuffix={sticker.id}
                  bgShape="scallop"
                  centerIcon="spark"
                />
              )}
            </div>
          );
        })}
      </div>
    </footer>
  );
}
