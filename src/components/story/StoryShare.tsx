"use client";

import { RefObject, useCallback, useState } from "react";
import { motion } from "framer-motion";
import { toPng } from "html-to-image";
import { GitWrappedData } from "@/lib/types";
import RobotMascot from "@/components/RobotMascot";

interface Props {
  data: GitWrappedData;
  shareRef: RefObject<HTMLDivElement | null>;
}

export default function StoryShare({ data, shareRef }: Props) {
  const [copied, setCopied] = useState(false);

  const handleDownload = useCallback(async () => {
    if (!shareRef.current) return;
    try {
      const dataUrl = await toPng(shareRef.current, { pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `git-wrapped-${data.username}-${data.year}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate image:", err);
    }
  }, [shareRef, data.username, data.year]);

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative" onClick={(e) => e.stopPropagation()}>
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood="proud" size={130} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-6"
      >
        Share your wrapped
      </motion.p>

      {/* Card preview */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
      >
        <div
          ref={shareRef}
          className="bg-gradient-to-br from-[#12121a] via-[#1a1a26] to-[#0a0a0f] border border-[#2a2a3a] rounded-2xl p-6 w-[320px]"
        >
          <div className="flex items-center gap-3 mb-5">
            <img src={data.avatarUrl} alt={data.username} className="w-9 h-9 rounded-full border-2 border-[#f97316]" />
            <div>
              <div className="font-bold text-xs">{data.username}</div>
              <div className="text-[#8a889a] text-[10px] font-mono">{data.year} Wrapped</div>
            </div>
          </div>

          <div className="text-center mb-5">
            <div className="text-4xl mb-1">{data.archetype.emoji}</div>
            <div className="text-[#f97316] font-bold text-sm">{data.archetype.name}</div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-center">
            {[
              { v: data.totalCommits, l: "Commits" },
              { v: `${data.longestStreak}d`, l: "Streak" },
              { v: data.totalRepos, l: "Repos" },
              { v: data.languages[0]?.language || "—", l: "Top Lang" },
            ].map((s) => (
              <div key={s.l} className="bg-[#0a0a0f] rounded-lg py-2.5 px-2">
                <div className="font-mono text-sm font-bold text-[#f97316]">{s.v}</div>
                <div className="text-[#8a889a] text-[9px]">{s.l}</div>
              </div>
            ))}
          </div>

          <div className="mt-3 text-center text-[#8a889a]/40 text-[9px] font-mono">gitwrapped.dev</div>
        </div>
      </motion.div>

      {/* Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="flex gap-3 mt-6"
      >
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer text-sm"
        >
          📸 Download
        </button>
        <button
          onClick={() => {
            navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="inline-flex items-center gap-2 border border-[#2a2a3a] hover:border-[#f97316] text-[#e8e6f0] font-semibold px-5 py-2.5 rounded-xl transition-colors cursor-pointer text-sm"
        >
          {copied ? "✓ Copied" : "🔗 Copy Link"}
        </button>
      </motion.div>
    </div>
  );
}
