import React from "react";

/**
 * Global hidden SVG optical filter `#nuda-liquid-glass` inspired by archisvaze/liquid-glass.
 * Combines subtle organic micro-displacement + Gaussian softening + specular rim highlight.
 */
export const LiquidGlassDefs: React.FC = () => (
  <svg
    aria-hidden="true"
    focusable="false"
    style={{ position: "fixed", width: 0, height: 0, pointerEvents: "none", overflow: "hidden" }}
  >
    <defs>
      <filter id="nuda-liquid-glass" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.012 0.018"
          numOctaves={2}
          seed={7}
          result="noise"
        />
        <feGaussianBlur in="noise" stdDeviation={1.8} result="softNoise" />
        <feDisplacementMap
          in="SourceGraphic"
          in2="softNoise"
          scale={5}
          xChannelSelector="R"
          yChannelSelector="G"
          result="refracted"
        />
        <feSpecularLighting
          in="softNoise"
          surfaceScale={2.2}
          specularConstant={0.65}
          specularExponent={26}
          lightingColor="#ffffff"
          result="specular"
        >
          <fePointLight x={-120} y={-220} z={260} />
        </feSpecularLighting>
        <feComposite in="specular" in2="SourceAlpha" operator="in" result="specularClipped" />
        <feBlend in="refracted" in2="specularClipped" mode="screen" />
      </filter>
    </defs>
  </svg>
);
