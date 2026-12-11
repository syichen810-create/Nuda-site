import React from "react";
import { motion } from "motion/react";

interface TextBlurRevealProps {
  lines: string[];
  className?: string;
}

export const TextBlurReveal: React.FC<TextBlurRevealProps> = ({ lines, className = "" }) => {
  return (
    <h1 className={className}>
      {lines.map((line, idx) => (
        <motion.span
          key={line}
          initial={{ opacity: 0, y: 18, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.65,
            delay: 0.08 + idx * 0.11,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="block"
        >
          {line}
        </motion.span>
      ))}
    </h1>
  );
};
