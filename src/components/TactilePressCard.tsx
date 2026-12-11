import React, { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

interface TactilePressCardProps {
  children: React.ReactNode;
  isDark: boolean;
  /** Maximum 3D tilt angle in degrees (press-down polarity). */
  maxTilt?: number;
  /** Scale when hovered with a mouse pointer (subtle press-down). */
  pressScale?: number;
  /** Deeper scale when actively pressed (pointerdown). */
  deepPressScale?: number;
  /** Optional custom box-shadow at rest. */
  restShadow?: string;
  /** Optional tightened box-shadow while hovered/pressed. */
  pressedShadow?: string;
  /** Optional surface style applied to the inner 3D card container. */
  surfaceStyle?: React.CSSProperties;
  /** Rounded corners / layout classes for the inner 3D card container. */
  className?: string;
  /** Outer wrapper classes (perspective container). */
  wrapperClassName?: string;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  role?: string;
  tabIndex?: number;
  "aria-label"?: string;
}

const SPRING_CONFIG = { stiffness: 320, damping: 26, mass: 0.7 };

/**
 * Reusable 3D tactile press-down card:
 * - Strictly calibrated press-down polarity:
 *   rotateX = -ny * maxTilt (top half ny < 0 -> rotateX > 0 -> top edge presses INTO screen)
 *   rotateY = +nx * maxTilt (right half nx > 0 -> rotateY > 0 -> right edge presses INTO screen)
 * - Subtle press-down scale (0.986-0.988 hover, 0.972 pointerdown) + tightened shadow
 * - Zero dark/black hover borders, zero subpixel mask-composite rings;
 *   uses soft cool-white glass surface sheen + Chromium 3D edge anti-aliasing
 * - Mouse-only hover 3D tilt; respects prefers-reduced-motion
 */
export const TactilePressCard: React.FC<TactilePressCardProps> = ({
  children,
  isDark,
  maxTilt = 6,
  pressScale = 0.986,
  deepPressScale = 0.972,
  restShadow,
  pressedShadow,
  surfaceStyle,
  className = "",
  wrapperClassName = "",
  onClick,
  onKeyDown,
  role,
  tabIndex,
  "aria-label": ariaLabel,
}) => {
  const reducedMotion = useReducedMotion();
  const innerRef = useRef<HTMLDivElement | null>(null);
  const hoveringRef = useRef(false);
  const pressedRef = useRef(false);

  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rawScale = useMotionValue(1);

  const rotateX = useSpring(rawRotateX, SPRING_CONFIG);
  const rotateY = useSpring(rawRotateY, SPRING_CONFIG);
  const scale = useSpring(rawScale, SPRING_CONFIG);

  const updatePointerPhysics = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = innerRef.current;
    if (!el || reducedMotion || e.pointerType !== "mouse") return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const xRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const yRatio = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const nx = (xRatio - 0.5) * 2;
    const ny = (yRatio - 0.5) * 2;

    // Press-down polarity: pointer presses that corner/edge INTO the screen
    rawRotateX.set(-ny * maxTilt);
    rawRotateY.set(nx * maxTilt);
    rawScale.set(pressedRef.current ? deepPressScale : pressScale);

    const glareAngle = Math.atan2(yRatio - 0.5, xRatio - 0.5) * (180 / Math.PI) + 135;
    el.style.setProperty("--mx", `${(xRatio * 100).toFixed(2)}%`);
    el.style.setProperty("--my", `${(yRatio * 100).toFixed(2)}%`);
    el.style.setProperty("--glare-angle", `${glareAngle.toFixed(1)}deg`);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reducedMotion) return;
    hoveringRef.current = true;
    setIsHovered(true);
    updatePointerPhysics(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || reducedMotion) return;
    if (!hoveringRef.current) {
      hoveringRef.current = true;
      setIsHovered(true);
    }
    updatePointerPhysics(e);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pressedRef.current = true;
    setIsPressed(true);
    if (!reducedMotion) {
      rawScale.set(e.pointerType === "mouse" ? deepPressScale : 0.98);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pressedRef.current = false;
    setIsPressed(false);
    if (!reducedMotion) {
      rawScale.set(e.pointerType === "mouse" && hoveringRef.current ? pressScale : 1);
    }
  };

  const handlePointerLeave = () => {
    hoveringRef.current = false;
    pressedRef.current = false;
    setIsHovered(false);
    setIsPressed(false);
    rawRotateX.set(0);
    rawRotateY.set(0);
    rawScale.set(1);
  };

  const activeShadow =
    isHovered || isPressed ? (pressedShadow ?? restShadow) : restShadow;

  return (
    <div className={wrapperClassName} style={{ perspective: "1100px" }}>
      <motion.div
        ref={innerRef}
        data-tactile-inner="true"
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        onClick={onClick}
        onKeyDown={onKeyDown}
        role={role}
        tabIndex={tabIndex}
        aria-label={ariaLabel}
        style={{
          ...surfaceStyle,
          rotateX: reducedMotion ? 0 : rotateX,
          rotateY: reducedMotion ? 0 : rotateY,
          scale: reducedMotion ? 1 : scale,
          boxShadow: activeShadow ?? surfaceStyle?.boxShadow,
          transformStyle: "preserve-3d",
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          outline: "1px solid transparent",
          willChange: isHovered || isPressed ? "transform" : "auto",
        }}
        className={`relative transform-gpu overflow-hidden transition-[box-shadow] duration-200 ${className}`}
      >
        {children}

        {/* 柔和表面玻璃扫光层（浅色为冷白/极淡冰蓝玻璃光，深色为钛银微光，绝无深色硬边） */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            mixBlendMode: isDark ? "overlay" : "soft-light",
            background: isDark
              ? `
                radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.28) 0%, rgba(226, 232, 240, 0.08) 44%, transparent 74%),
                linear-gradient(var(--glare-angle, 128deg), transparent 28%, rgba(255, 255, 255, 0.14) 50%, transparent 72%)
              `
              : `
                radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(255, 255, 255, 0.85) 0%, rgba(148, 163, 184, 0.14) 44%, transparent 74%),
                linear-gradient(var(--glare-angle, 128deg), transparent 28%, rgba(255, 255, 255, 0.42) 50%, transparent 72%)
              `,
          }}
        />
      </motion.div>
    </div>
  );
};
