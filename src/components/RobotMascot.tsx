"use client";

import { motion } from "framer-motion";

export type RobotMood =
  | "wave"        // intro — friendly wave
  | "surprised"   // stats — jaw drop
  | "point"       // heatmap — pointing at data
  | "think"       // languages — hand on chin
  | "sleepy"      // clock — night owl
  | "energetic"   // clock — early bird / 9-to-5
  | "dance"       // vibes — bobbing
  | "scratch"     // archetype guess — confused
  | "celebrate"   // archetype reveal — correct guess
  | "shrug"       // archetype reveal — wrong guess
  | "proud";      // share — holding up card

interface Props {
  mood: RobotMood;
  size?: number;
  className?: string;
}

export default function RobotMascot({ mood, size = 100, className = "" }: Props) {
  const s = size / 100; // scale factor

  // Eye variants by mood
  const getEyes = () => {
    switch (mood) {
      case "surprised":
        return { leftR: 5 * s, rightR: 5 * s, yOffset: 0 }; // wide eyes
      case "sleepy":
        return { leftR: 3 * s, rightR: 3 * s, yOffset: 2 * s }; // droopy
      case "celebrate":
        return { leftR: 4 * s, rightR: 4 * s, yOffset: -1 * s }; // happy
      case "scratch":
        return { leftR: 3.5 * s, rightR: 4.5 * s, yOffset: 0 }; // asymmetric confused
      default:
        return { leftR: 3.5 * s, rightR: 3.5 * s, yOffset: 0 };
    }
  };

  // Mouth shape
  const getMouth = () => {
    switch (mood) {
      case "surprised":
        return "circle"; // O mouth
      case "celebrate":
      case "dance":
      case "wave":
      case "proud":
        return "smile";
      case "sleepy":
        return "flat";
      case "shrug":
        return "wobbly";
      case "scratch":
      case "think":
        return "hmm";
      default:
        return "smile";
    }
  };

  const eyes = getEyes();
  const mouth = getMouth();

  // Body bounce
  const bodyAnimation = () => {
    switch (mood) {
      case "dance":
        return { y: [0, -6 * s, 0, -4 * s, 0], rotate: [0, -3, 0, 3, 0] };
      case "celebrate":
        return { y: [0, -10 * s, 0, -8 * s, 0], rotate: [0, -5, 0, 5, 0] };
      case "wave":
        return { y: [0, -3 * s, 0] };
      case "sleepy":
        return { y: [0, 2 * s, 0] };
      default:
        return { y: [0, -2 * s, 0] };
    }
  };

  // Left arm animation
  const leftArmAnimation = () => {
    switch (mood) {
      case "wave":
        return { rotate: [0, -40, -10, -40, -10, -40, 0], originX: 1, originY: 0 };
      case "celebrate":
        return { rotate: [0, -50, -20, -50], originX: 1, originY: 0 };
      case "shrug":
        return { rotate: -30, originX: 1, originY: 0 };
      case "scratch":
        return { rotate: [-20, -30, -20], originX: 1, originY: 0 };
      case "think":
        return { rotate: -25, originX: 1, originY: 0 };
      case "dance":
        return { rotate: [0, -30, 0, -20, 0], originX: 1, originY: 0 };
      case "proud":
        return { rotate: -15, originX: 1, originY: 0 };
      default:
        return { rotate: [0, -5, 0], originX: 1, originY: 0 };
    }
  };

  // Right arm animation
  const rightArmAnimation = () => {
    switch (mood) {
      case "point":
        return { rotate: -60, originX: 0, originY: 0 };
      case "celebrate":
        return { rotate: [0, 50, 20, 50], originX: 0, originY: 0 };
      case "shrug":
        return { rotate: 30, originX: 0, originY: 0 };
      case "dance":
        return { rotate: [0, 30, 0, 20, 0], originX: 0, originY: 0 };
      case "proud":
        return { rotate: 15, originX: 0, originY: 0 };
      default:
        return { rotate: [0, 5, 0], originX: 0, originY: 0 };
    }
  };

  const transitionLoop = { repeat: Infinity, duration: mood === "dance" ? 0.6 : 1.5, ease: "easeInOut" as const };
  const transitionOnce = { duration: 0.6, ease: "easeOut" as const };

  const isLooping = ["wave", "dance", "celebrate", "sleepy", "scratch"].includes(mood);
  const transition = isLooping ? transitionLoop : transitionOnce;

  const cx = 50 * s; // center x
  const headY = 18 * s;
  const bodyY = 48 * s;

  return (
    <motion.div
      className={`pointer-events-none ${className}`}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.3 }}
    >
      <motion.svg
        width={size}
        height={size}
        viewBox={`0 0 ${100 * s} ${100 * s}`}
        animate={bodyAnimation()}
        transition={transition}
      >
        {/* Glow behind head */}
        <circle cx={cx} cy={headY + 5 * s} r={22 * s} fill="rgba(249,115,22,0.08)" />

        {/* Antenna */}
        <motion.line
          x1={cx} y1={2 * s} x2={cx} y2={headY - 14 * s}
          stroke="#f97316"
          strokeWidth={1.5 * s}
          strokeLinecap="round"
        />
        <motion.circle
          cx={cx} cy={1.5 * s} r={2.5 * s}
          fill="#f97316"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
        />

        {/* Head */}
        <rect
          x={cx - 16 * s} y={headY - 12 * s}
          width={32 * s} height={26 * s}
          rx={8 * s}
          fill="#1a1a26"
          stroke="#f97316"
          strokeWidth={1.5 * s}
        />

        {/* Eyes */}
        <motion.circle
          cx={cx - 7 * s} cy={headY + eyes.yOffset}
          r={eyes.leftR}
          fill="#f97316"
          animate={mood === "sleepy" ? { r: [eyes.leftR, 1.5 * s, eyes.leftR] } : {}}
          transition={mood === "sleepy" ? { repeat: Infinity, duration: 3, repeatDelay: 2 } : {}}
        />
        <motion.circle
          cx={cx + 7 * s} cy={headY + eyes.yOffset}
          r={eyes.rightR}
          fill="#f97316"
          animate={mood === "sleepy" ? { r: [eyes.rightR, 1.5 * s, eyes.rightR] } : {}}
          transition={mood === "sleepy" ? { repeat: Infinity, duration: 3, repeatDelay: 2, delay: 0.1 } : {}}
        />

        {/* Eye shine */}
        {mood !== "sleepy" && (
          <>
            <circle cx={cx - 5.5 * s} cy={headY - 1.5 * s + eyes.yOffset} r={1.2 * s} fill="white" opacity={0.6} />
            <circle cx={cx + 8.5 * s} cy={headY - 1.5 * s + eyes.yOffset} r={1.2 * s} fill="white" opacity={0.6} />
          </>
        )}

        {/* Mouth */}
        {mouth === "smile" && (
          <path
            d={`M${cx - 6 * s},${headY + 8 * s} Q${cx},${headY + 13 * s} ${cx + 6 * s},${headY + 8 * s}`}
            fill="none" stroke="#f97316" strokeWidth={1.5 * s} strokeLinecap="round"
          />
        )}
        {mouth === "circle" && (
          <motion.circle
            cx={cx} cy={headY + 9 * s} r={3.5 * s}
            fill="none" stroke="#f97316" strokeWidth={1.5 * s}
            animate={{ r: [2.5 * s, 4 * s, 2.5 * s] }}
            transition={{ repeat: Infinity, duration: 1 }}
          />
        )}
        {mouth === "flat" && (
          <line
            x1={cx - 5 * s} y1={headY + 9 * s} x2={cx + 5 * s} y2={headY + 9 * s}
            stroke="#f97316" strokeWidth={1.5 * s} strokeLinecap="round"
          />
        )}
        {mouth === "hmm" && (
          <path
            d={`M${cx - 5 * s},${headY + 8 * s} Q${cx},${headY + 10 * s} ${cx + 5 * s},${headY + 7 * s}`}
            fill="none" stroke="#f97316" strokeWidth={1.5 * s} strokeLinecap="round"
          />
        )}
        {mouth === "wobbly" && (
          <motion.path
            d={`M${cx - 6 * s},${headY + 8.5 * s} Q${cx - 3 * s},${headY + 7 * s} ${cx},${headY + 9 * s} Q${cx + 3 * s},${headY + 11 * s} ${cx + 6 * s},${headY + 8.5 * s}`}
            fill="none" stroke="#f97316" strokeWidth={1.5 * s} strokeLinecap="round"
            animate={{ d: [
              `M${cx - 6 * s},${headY + 8.5 * s} Q${cx - 3 * s},${headY + 7 * s} ${cx},${headY + 9 * s} Q${cx + 3 * s},${headY + 11 * s} ${cx + 6 * s},${headY + 8.5 * s}`,
              `M${cx - 6 * s},${headY + 9 * s} Q${cx - 3 * s},${headY + 10 * s} ${cx},${headY + 8 * s} Q${cx + 3 * s},${headY + 7 * s} ${cx + 6 * s},${headY + 9 * s}`,
            ]}}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        )}

        {/* Body */}
        <rect
          x={cx - 14 * s} y={bodyY - 8 * s}
          width={28 * s} height={22 * s}
          rx={6 * s}
          fill="#1a1a26"
          stroke="#f97316"
          strokeWidth={1.5 * s}
        />

        {/* Chest light */}
        <motion.circle
          cx={cx} cy={bodyY + 3 * s} r={3 * s}
          fill="#f97316"
          opacity={0.3}
          animate={{ opacity: [0.2, 0.6, 0.2] }}
          transition={{ repeat: Infinity, duration: 2 }}
        />

        {/* Left arm */}
        <motion.line
          x1={cx - 14 * s} y1={bodyY - 2 * s}
          x2={cx - 24 * s} y2={bodyY + 12 * s}
          stroke="#f97316"
          strokeWidth={2 * s}
          strokeLinecap="round"
          animate={leftArmAnimation()}
          transition={transition}
        />
        {/* Left hand */}
        <motion.circle
          cx={cx - 24 * s} cy={bodyY + 12 * s}
          r={2.5 * s}
          fill="#f97316"
          animate={leftArmAnimation()}
          transition={transition}
        />

        {/* Right arm */}
        <motion.line
          x1={cx + 14 * s} y1={bodyY - 2 * s}
          x2={cx + 24 * s} y2={bodyY + 12 * s}
          stroke="#f97316"
          strokeWidth={2 * s}
          strokeLinecap="round"
          animate={rightArmAnimation()}
          transition={transition}
        />
        {/* Right hand */}
        <motion.circle
          cx={cx + 24 * s} cy={bodyY + 12 * s}
          r={2.5 * s}
          fill="#f97316"
          animate={rightArmAnimation()}
          transition={transition}
        />

        {/* Legs */}
        <line
          x1={cx - 7 * s} y1={bodyY + 14 * s}
          x2={cx - 9 * s} y2={bodyY + 24 * s}
          stroke="#f97316" strokeWidth={2 * s} strokeLinecap="round"
        />
        <line
          x1={cx + 7 * s} y1={bodyY + 14 * s}
          x2={cx + 9 * s} y2={bodyY + 24 * s}
          stroke="#f97316" strokeWidth={2 * s} strokeLinecap="round"
        />

        {/* Feet */}
        <ellipse cx={cx - 10 * s} cy={bodyY + 25 * s} rx={4 * s} ry={2 * s} fill="#f97316" opacity={0.6} />
        <ellipse cx={cx + 10 * s} cy={bodyY + 25 * s} rx={4 * s} ry={2 * s} fill="#f97316" opacity={0.6} />

        {/* Thought bubbles for "think" mood */}
        {mood === "think" && (
          <>
            <motion.circle
              cx={cx + 22 * s} cy={headY - 16 * s} r={2 * s}
              fill="#f97316" opacity={0.3}
              animate={{ opacity: [0.2, 0.5, 0.2], y: [0, -2 * s, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            />
            <motion.circle
              cx={cx + 28 * s} cy={headY - 22 * s} r={3 * s}
              fill="#f97316" opacity={0.3}
              animate={{ opacity: [0.3, 0.6, 0.3], y: [0, -2 * s, 0] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}
            />
          </>
        )}

        {/* Star particles for "celebrate" */}
        {mood === "celebrate" && (
          <>
            {[
              { x: cx - 20 * s, y: 5 * s, delay: 0 },
              { x: cx + 22 * s, y: 8 * s, delay: 0.2 },
              { x: cx - 10 * s, y: 0, delay: 0.4 },
              { x: cx + 12 * s, y: 2 * s, delay: 0.6 },
            ].map((star, i) => (
              <motion.text
                key={i}
                x={star.x} y={star.y}
                fontSize={6 * s}
                animate={{ opacity: [0, 1, 0], y: [star.y, star.y - 8 * s, star.y], scale: [0.5, 1.2, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.2, delay: star.delay }}
              >
                &#x2726;
              </motion.text>
            ))}
          </>
        )}
      </motion.svg>
    </motion.div>
  );
}
