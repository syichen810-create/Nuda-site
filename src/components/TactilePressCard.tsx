import React, { useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

interface TactilePressCardProps {
  children: React.ReactNode;
  isDark: boolean;
  /** Maximum 3D tilt angle in degrees on desktop mouse hover. */
  maxTilt?: number;
  /** Scale when hovered with a mouse pointer (desktop only). */
  pressScale?: number;
  /** Deeper scale when actively pressed (desktop mouse). */
  deepPressScale?: number;
  /** Optional custom box-shadow at rest. */
  restShadow?: string;
  /** Optional tightened box-shadow while hovered/pressed. */
  pressedShadow?: string;
  /** Optional surface style applied to the inner card container. */
  surfaceStyle?: React.CSSProperties;
  /** Rounded corners / layout classes for the inner card container. */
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
 * Clean Apple HIG tactile press card:
 * - Zero metallic glare masks, zero backdrop-blur on content cards
 * - Desktop mouse hover: subtle 3D press-down tilt + tightened shadow
 * - Mobile touch: zero 3D tilt / zero pointer tracking, crisp active:scale-[0.985] tap feedback
 */
export const TactilePressCard: React.FC<TactilePressCardProps> = ({
  children,
  maxTilt = 6,
  pressScale = 0.988,
  deepPressScale = 0.976,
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

    rawRotateX.set(-ny * maxTilt);
    rawRotateY.set(nx * maxTilt);
    rawScale.set(pressedRef.current ? deepPressScale : pressScale);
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
    if (e.pointerType !== "mouse") return;
    pressedRef.current = true;
    setIsPressed(true);
    if (!reducedMotion) {
      rawScale.set(deepPressScale);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    pressedRef.current = false;
    setIsPressed(false);
    if (!reducedMotion) {
      rawScale.set(hoveringRef.current ? pressScale : 1);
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
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
          outline: "1px solid transparent",
        }}
        className={`relative transform-gpu overflow-hidden transition-[box-shadow,transform] duration-150 active:scale-[0.985] md:active:scale-100 ${className}`}
      >
        {children}
      </motion.div>
    </div>
  );
};
