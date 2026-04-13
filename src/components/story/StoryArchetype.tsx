"use client";

import { motion } from "framer-motion";
import { GitWrappedData } from "@/lib/types";
import RobotMascot from "@/components/RobotMascot";

interface Props {
  data: GitWrappedData;
  guessedArchetype?: string | null;
}

export default function StoryArchetype({ data, guessedArchetype }: Props) {
  const { archetype } = data;
  const guessedCorrectly = guessedArchetype === archetype.name;

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative">
      {/* Robot celebrates or shrugs based on guess */}
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood={guessedCorrectly ? "celebrate" : "shrug"} size={130} />
      </div>

      {/* Dramatic glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        <div className="w-[400px] h-[400px] rounded-full bg-[radial-gradient(circle,rgba(249,115,22,0.12)_0%,transparent_60%)]" />
      </motion.div>

      {/* Guess result badge */}
      {guessedArchetype && (
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.5 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
          className={`z-10 mb-4 px-4 py-1.5 rounded-full font-mono text-xs font-bold border ${
            guessedCorrectly
              ? "bg-[#22c55e]/15 border-[#22c55e]/40 text-[#22c55e]"
              : "bg-[#ef4444]/15 border-[#ef4444]/40 text-[#ef4444]"
          }`}
        >
          {guessedCorrectly ? "You nailed it!" : "Not quite — but here's the truth..."}
        </motion.div>
      )}

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-8 z-10"
      >
        You are...
      </motion.p>

      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 120, damping: 10 }}
        className="text-8xl md:text-9xl mb-6 z-10"
      >
        {archetype.emoji}
      </motion.div>

      <motion.h2
        initial={{ opacity: 0, y: 30, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 1.2, type: "spring", stiffness: 100 }}
        className="font-[family-name:var(--font-playfair)] text-4xl md:text-5xl font-black text-[#f97316] text-center z-10 mb-4"
      >
        {archetype.name}
      </motion.h2>

      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6 }}
        className="text-[#8a889a] text-lg text-center max-w-md leading-relaxed z-10"
      >
        {archetype.description}
      </motion.p>

      {/* Floating particles */}
      {Array.from({ length: 12 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-[#f97316] z-0"
          initial={{
            x: 0, y: 0, opacity: 0,
          }}
          animate={{
            x: (Math.random() - 0.5) * 400,
            y: (Math.random() - 0.5) * 400,
            opacity: [0, 0.6, 0],
            scale: [0, 1.5, 0],
          }}
          transition={{
            delay: 0.8 + i * 0.1,
            duration: 2 + Math.random(),
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}
