import React from "react";
import { motion } from "motion/react";
import { TactilePressCard } from "./TactilePressCard";

interface SpotlightCardProps {
  children: React.ReactNode;
  isDark: boolean;
  primaryColor?: string;
  className?: string;
  delay?: number;
  /** Skip scroll-reveal animation (used in horizontal tracks & marquees for zero pop-in flicker). */
  instantReveal?: boolean;
}

/**
 * Clean Apple HIG layered surface card:
 * - Light mode: solid white (`bg-white`) + hairline border (`border-black/[0.06]`) + soft diffuse shadow
 * - Dark mode: Apple dark elevated surface (`#1C1C1E`) + hairline white border (`border-white/[0.08]`)
 * - Zero `backdrop-blur` on content cards (120Hz smooth mobile scrolling)
 * - Desktop: restrained hover press feedback via TactilePressCard; Mobile: crisp `active:scale-[0.985]`
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  isDark,
  className = "",
  delay = 0,
  instantReveal = false,
}) => {
  const restShadow = isDark
    ? "0 4px 20px rgba(0, 0, 0, 0.36)"
    : "0 2px 12px rgba(0, 0, 0, 0.04)";

  const pressedShadow = isDark
    ? "0 2px 10px rgba(0, 0, 0, 0.32)"
    : "0 1px 6px rgba(0, 0, 0, 0.05)";

  const cardInner = (
    <TactilePressCard
      isDark={isDark}
      maxTilt={3.5}
      pressScale={0.99}
      deepPressScale={0.98}
      restShadow={restShadow}
      pressedShadow={pressedShadow}
      wrapperClassName="h-full"
      className={`h-full rounded-[22px] p-5 md:rounded-[24px] md:p-6 ${
        isDark
          ? "border border-white/[0.08] bg-[#1C1C1E]"
          : "border border-black/[0.06] bg-white"
      } ${className}`}
    >
      <div className="relative z-10 h-full">{children}</div>
    </TactilePressCard>
  );

  if (instantReveal) {
    return <div className="h-full">{cardInner}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      {cardInner}
    </motion.div>
  );
};
