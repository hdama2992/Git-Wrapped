"use client";

import { motion } from "framer-motion";
import { GitWrappedData } from "@/lib/types";
import RobotMascot from "@/components/RobotMascot";

const VIBE_CONFIG = [
  { key: "feat" as const, label: "feat", emoji: "✨", color: "#22c55e" },
  { key: "fix" as const, label: "fix", emoji: "🐛", color: "#ef4444" },
  { key: "refactor" as const, label: "refactor", emoji: "♻️", color: "#3b82f6" },
  { key: "wip" as const, label: "wip", emoji: "🚧", color: "#eab308" },
  { key: "docs" as const, label: "docs", emoji: "📝", color: "#8b5cf6" },
  { key: "other" as const, label: "other", emoji: "📦", color: "#8a889a" },
];

export default function StoryVibes({ data }: { data: GitWrappedData }) {
  const vibes = data.commitVibes;
  const total = vibes.totalCommits || 1;

  // Find dominant vibe
  const sorted = VIBE_CONFIG.map((v) => ({ ...v, count: vibes[v.key] })).sort((a, b) => b.count - a.count);
  const dominant = sorted[0];

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative">
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood="dance" size={120} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-4"
      >
        Your commit vibes
      </motion.p>

      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring" }}
        className="text-center mb-8"
      >
        <span className="text-5xl">{dominant.emoji}</span>
        <p className="text-lg text-[#8a889a] mt-2">
          Mostly <span className="font-bold" style={{ color: dominant.color }}>{dominant.label}</span> energy
        </p>
      </motion.div>

      <div className="w-full max-w-sm space-y-4">
        {sorted.map((vibe, i) => {
          const percentage = Math.round((vibe.count / total) * 100);
          return (
            <motion.div
              key={vibe.key}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className="flex items-center gap-3"
            >
              <span className="text-xl w-8 text-center">{vibe.emoji}</span>
              <span className="font-mono text-xs w-16" style={{ color: vibe.color }}>{vibe.label}</span>
              <div className="flex-1 h-2.5 bg-[#1a1a26] rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: vibe.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ delay: 0.7 + i * 0.1, duration: 0.7 }}
                />
              </div>
              <span className="font-mono text-xs text-[#8a889a] w-8 text-right">{percentage}%</span>
            </motion.div>
          );
        })}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5 }}
        className="mt-10 bg-[#1a1a26] border border-[#2a2a3a] rounded-xl px-6 py-4 text-center"
      >
        <p className="text-[#8a889a] text-xs font-mono uppercase tracking-wider mb-1">favorite word</p>
        <p className="text-3xl font-black text-[#f97316] font-mono">&ldquo;{vibes.topWord}&rdquo;</p>
      </motion.div>
    </div>
  );
}
