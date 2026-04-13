"use client";

import { motion } from "framer-motion";
import { GitWrappedData, ArchetypeName } from "@/lib/types";
import { playTick } from "@/lib/audio";
import RobotMascot from "@/components/RobotMascot";

const ARCHETYPE_OPTIONS: { name: ArchetypeName; emoji: string }[] = [
  { name: "The Midnight Refactorer", emoji: "🌙" },
  { name: "The One-Commit Wonder", emoji: "☝️" },
  { name: "The Streak Machine", emoji: "🔥" },
  { name: "The Polyglot", emoji: "🌐" },
  { name: "The Weekend Warrior", emoji: "⚔️" },
  { name: "The Early Bird", emoji: "🐦" },
  { name: "The Fix-It Felix", emoji: "🔧" },
  { name: "The Feature Factory", emoji: "🏭" },
];

interface Props {
  data: GitWrappedData;
  onGuess: (name: string) => void;
}

export default function StoryArchetypeGuess({ data, onGuess }: Props) {
  const handleGuess = (name: string) => {
    playTick();
    onGuess(name);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative" onClick={(e) => e.stopPropagation()}>
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood="scratch" size={120} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-3"
      >
        Before we reveal...
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="font-[family-name:var(--font-playfair)] text-2xl md:text-3xl font-black text-center mb-2"
      >
        What kind of coder <span className="text-[#f97316]">are you?</span>
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-[#8a889a] text-sm mb-8 text-center"
      >
        Take a guess — let&apos;s see if you know yourself
      </motion.p>

      <div className="grid grid-cols-2 gap-2.5 w-full max-w-sm">
        {ARCHETYPE_OPTIONS.map((arch, i) => (
          <motion.button
            key={arch.name}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 + i * 0.06, type: "spring", stiffness: 200 }}
            whileHover={{ scale: 1.05, borderColor: "#f97316" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleGuess(arch.name)}
            className="flex flex-col items-center gap-1.5 bg-[#1a1a26] border border-[#2a2a3a] rounded-xl py-3 px-2 cursor-pointer transition-colors hover:bg-[#1a1a26]/80"
          >
            <span className="text-2xl">{arch.emoji}</span>
            <span className="text-[10px] md:text-xs font-mono text-[#e8e6f0] text-center leading-tight">{arch.name}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
