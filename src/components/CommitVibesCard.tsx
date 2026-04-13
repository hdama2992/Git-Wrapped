"use client";

import { motion } from "framer-motion";
import { CommitVibes } from "@/lib/types";

const VIBE_CONFIG = [
  { key: "feat" as const, label: "feat", emoji: "✨", color: "#22c55e" },
  { key: "fix" as const, label: "fix", emoji: "🐛", color: "#ef4444" },
  { key: "refactor" as const, label: "refactor", emoji: "♻️", color: "#3b82f6" },
  { key: "wip" as const, label: "wip", emoji: "🚧", color: "#eab308" },
  { key: "docs" as const, label: "docs", emoji: "📝", color: "#8b5cf6" },
  { key: "other" as const, label: "other", emoji: "📦", color: "#8a889a" },
];

export default function CommitVibesCard({ vibes }: { vibes: CommitVibes }) {
  const total = vibes.totalCommits || 1;

  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-8">
      <h2 className="font-mono text-xs uppercase tracking-[3px] text-[#f97316] mb-6 flex items-center gap-3">
        Commit Message Vibes
        <span className="flex-1 h-px bg-[#2a2a3a]" />
      </h2>

      <div className="space-y-4">
        {VIBE_CONFIG.map((vibe, i) => {
          const count = vibes[vibe.key];
          const percentage = Math.round((count / total) * 100);

          return (
            <motion.div
              key={vibe.key}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3"
            >
              <span className="text-lg w-8 text-center">{vibe.emoji}</span>
              <span className="font-mono text-sm w-20">{vibe.label}</span>
              <div className="flex-1 h-2 bg-[#1a1a26] rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: vibe.color }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${percentage}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.6 }}
                />
              </div>
              <span className="font-mono text-xs text-[#8a889a] w-16 text-right">
                {count} ({percentage}%)
              </span>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 bg-[#1a1a26] border border-[#2a2a3a] rounded-lg p-4 text-center">
        <p className="text-[#8a889a] text-xs font-mono uppercase tracking-wider mb-1">
          Most used word
        </p>
        <p className="text-2xl font-bold text-[#f97316] font-mono">
          &ldquo;{vibes.topWord}&rdquo;
        </p>
      </div>
    </div>
  );
}
