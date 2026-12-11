import React from "react";

interface LiquidGlassSurfaceProps {
  children: React.ReactNode;
  isDark: boolean;
  className?: string;
  style?: React.CSSProperties;
  rounded?: string;
  refract?: boolean;
}

/**
 * Multi-layered Liquid Glass surface:
 * - High-saturation blur (`blur(22px) saturate(185%)`)
 * - Specular top highlight rim + diffused drop shadow
 * - Subtle SVG `#nuda-liquid-glass` optical refraction film without softening foreground text
 */
export const LiquidGlassSurface: React.FC<LiquidGlassSurfaceProps> = ({
  children,
  isDark,
  className = "",
  style = {},
  rounded = "rounded-full",
  refract = true,
}) => {
  const glassStyle: React.CSSProperties = {
    backdropFilter: "blur(22px) saturate(185%)",
    WebkitBackdropFilter: "blur(22px) saturate(185%)",
    background: isDark
      ? "linear-gradient(180deg, rgba(32, 32, 40, 0.72) 0%, rgba(20, 20, 26, 0.62) 100%)"
      : "linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 100%)",
    boxShadow: isDark
      ? "inset 0 1px 0.5px rgba(255,255,255,0.22), inset 0 -1px 0.5px rgba(0,0,0,0.4), 0 12px 32px -8px rgba(0,0,0,0.55)"
      : "inset 0 1px 0.5px rgba(255,255,255,0.92), inset 0 -1px 0.5px rgba(15,23,42,0.06), 0 14px 36px -10px rgba(15,23,42,0.12)",
    border: isDark
      ? "1px solid rgba(255,255,255,0.11)"
      : "1px solid rgba(255,255,255,0.68)",
    ...style,
  };

  return (
    <div className={`relative overflow-hidden ${rounded} ${className}`} style={glassStyle}>
      {refract && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            filter: "url(#nuda-liquid-glass)",
            background: isDark
              ? "radial-gradient(120% 80% at 20% 0%, rgba(255,255,255,0.14) 0%, transparent 55%)"
              : "radial-gradient(120% 80% at 20% 0%, rgba(255,255,255,0.75) 0%, transparent 55%)",
          }}
        />
      )}
      <div className="relative z-10">{children}</div>
    </div>
  );
};
