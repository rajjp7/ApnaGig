"use client";
import { motion } from "framer-motion";

interface LogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export function ApnaGigLogo({ className, size = 32, animated = true }: LogoProps) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Road / Ground line */}
      <motion.line
        x1="4" y1="48" x2="60" y2="48"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity={0.3}
      />

      {/* === SCOOTER BODY === */}
      <motion.g
        animate={animated ? { y: [0, -1.5, 0, -1, 0] } : {}}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      >
        {/* Chassis / Body */}
        <motion.path
          d="M18 38 C18 38 20 28 28 26 L38 26 C42 26 46 30 46 34 L46 38 Z"
          fill="currentColor"
          opacity={0.9}
        />

        {/* Delivery box on back */}
        <motion.rect
          x="18" y="28" width="12" height="10" rx="2"
          fill="currentColor"
          opacity={0.7}
        />
        <motion.line
          x1="24" y1="28" x2="24" y2="38"
          stroke="white"
          strokeWidth="1"
          opacity={0.4}
        />
        <motion.line
          x1="18" y1="33" x2="30" y2="33"
          stroke="white"
          strokeWidth="1"
          opacity={0.4}
        />

        {/* Front fork */}
        <motion.path
          d="M44 30 L48 38"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity={0.9}
        />

        {/* Handlebar */}
        <motion.path
          d="M40 27 L46 25"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />

        {/* === RIDER === */}
        {/* Head */}
        <motion.circle
          cx="40" cy="21" r="4.5"
          fill="currentColor"
          animate={animated ? { rotate: [-3, 3, -3] } : {}}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          style={{ originX: "40px", originY: "21px" }}
        />

        {/* Helmet visor */}
        <motion.path
          d="M37 22 Q40 24 43 22"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity={0.5}
          fill="none"
        />

        {/* Torso */}
        <motion.path
          d="M40 25 C38 26 36 27 35 30 L40 30 L44 26 Z"
          fill="currentColor"
          opacity={0.85}
        />

        {/* Arm stretched forward */}
        <motion.path
          d="M40 27 C42 26 44 25 46 25"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          animate={animated ? { d: ["M40 27 C42 26 44 25 46 25", "M40 27 C42 25 44 24 46 24", "M40 27 C42 26 44 25 46 25"] } : {}}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.g>

      {/* REAR WHEEL */}
      <motion.g
        animate={animated ? { rotate: 360 } : {}}
        transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
        style={{ originX: "22px", originY: "44px" }}
      >
        <circle cx="22" cy="44" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="22" cy="44" r="2" fill="currentColor" />
        <line x1="22" y1="37" x2="22" y2="51" stroke="currentColor" strokeWidth="1.5" opacity={0.4} />
        <line x1="15" y1="44" x2="29" y2="44" stroke="currentColor" strokeWidth="1.5" opacity={0.4} />
      </motion.g>

      {/* FRONT WHEEL */}
      <motion.g
        animate={animated ? { rotate: 360 } : {}}
        transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
        style={{ originX: "48px", originY: "44px" }}
      >
        <circle cx="48" cy="44" r="7" stroke="currentColor" strokeWidth="2.5" fill="none" />
        <circle cx="48" cy="44" r="2" fill="currentColor" />
        <line x1="48" y1="37" x2="48" y2="51" stroke="currentColor" strokeWidth="1.5" opacity={0.4} />
        <line x1="41" y1="44" x2="55" y2="44" stroke="currentColor" strokeWidth="1.5" opacity={0.4} />
      </motion.g>

      {/* Speed trails */}
      <motion.g opacity={0.35}>
        <motion.line
          x1="4" y1="34" x2="16" y2="34"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          animate={animated ? { x1: [4, 8, 4], x2: [16, 14, 16], opacity: [0.5, 0, 0.5] } : {}}
          transition={{ duration: 0.6, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.line
          x1="6" y1="38" x2="14" y2="38"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          animate={animated ? { x1: [6, 9, 6], x2: [14, 12, 14], opacity: [0.4, 0, 0.4] } : {}}
          transition={{ duration: 0.6, repeat: Infinity, ease: "easeOut", delay: 0.1 }}
        />
        <motion.line
          x1="2" y1="42" x2="12" y2="42"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          animate={animated ? { x1: [2, 5, 2], x2: [12, 10, 12], opacity: [0.3, 0, 0.3] } : {}}
          transition={{ duration: 0.6, repeat: Infinity, ease: "easeOut", delay: 0.2 }}
        />
      </motion.g>
    </motion.svg>
  );
}
