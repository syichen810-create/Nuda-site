import React, { useRef, useState } from "react";
import { motion } from "motion/react";
import { TactilePressCard } from "./TactilePressCard";

interface SpotlightCardProps {
  children: React.ReactNode;
  isDark: boolean;
  primaryColor: string;
  className?: string;
  delay?: number;
}

/**
 * Unified feature/intro card combining:
 * - Scroll-reveal entrance
 * - Tactile 3D press-down tilt (restrained maxTilt=4.5, pressScale=0.986 for razor-sharp text)
 * - Uniform native hairline border + tightened desk-contact shadow on hover/press
 * - Soft cold-white/pastel surface spotlight (zero dark/black border artifacts in light mode)
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  isDark,
  primaryColor,
  className = "",
  delay = 0,
}) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !wrapRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  // 浅色极简白（primary=#18181b）禁止渲染深色光晕，改用冷白/极淡冰蓝玻璃光
  const isDarkPrimaryInLight = !isDark && primaryColor.toLowerCase() === "#18181b";
  const spotlightFill = isDark
    ? `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, rgba(255, 255, 255, 0.09), transparent 72%)`
    : isDarkPrimaryInLight
      ? `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, rgba(255, 255, 255, 0.85) 0%, rgba(148, 163, 184, 0.14) 48%, transparent 74%)`
      : `radial-gradient(280px circle at ${pos.x}px ${pos.y}px, ${primaryColor}1F 0%, transparent 72%)`;

  const restShadow = isDark
    ? "inset 0 1px 0 rgba(255,255,255,0.12), 0 14px 34px -14px rgba(0,0,0,0.56)"
    : "inset 0 1px 0 rgba(255,255,255,0.92), 0 14px 34px -14px rgba(15,23,42,0.09)";

  const pressedShadow = isDark
    ? "inset 0 0 0 1px rgba(255,255,255,0.16), inset 0 1px 0 rgba(255,255,255,0.28), 0 6px 18px -10px rgba(0,0,0,0.52)"
    : "inset 0 1px 0 rgba(255,255,255,0.96), 0 6px 18px -10px rgba(15,23,42,0.08)";

  return (
    <motion.div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") setHovered(true);
      }}
      onPointerLeave={() => setHovered(false)}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <TactilePressCard
        isDark={isDark}
        maxTilt={4.5}
        pressScale={0.986}
        deepPressScale={0.972}
        restShadow={restShadow}
        pressedShadow={pressedShadow}
        wrapperClassName="h-full"
        className={`h-full rounded-3xl p-6 transition-colors duration-300 ${className}`}
        surfaceStyle={{
          backdropFilter: "blur(18px) saturate(160%)",
          WebkitBackdropFilter: "blur(18px) saturate(160%)",
          background: isDark ? "rgba(24, 24, 30, 0.68)" : "rgba(255, 255, 255, 0.78)",
          border: isDark
            ? "1px solid rgba(255, 255, 255, 0.10)"
            : "1px solid rgba(15, 23, 42, 0.06)",
        }}
      >
        {/* 内部柔和玻璃/淡彩微光 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: hovered ? 1 : 0,
            background: spotlightFill,
          }}
        />
        <div className="relative z-10 h-full">{children}</div>
      </TactilePressCard>
    </motion.div>
  );
};
