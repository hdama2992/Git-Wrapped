"use client";

import { RefObject, useCallback, useState } from "react";
import { toPng } from "html-to-image";
import { GitWrappedData } from "@/lib/types";

interface ShareCardProps {
  data: GitWrappedData;
  shareRef: RefObject<HTMLDivElement | null>;
}

export default function ShareCard({ data, shareRef }: ShareCardProps) {
  const [copying, setCopying] = useState(false);

  const handleDownload = useCallback(async () => {
    if (!shareRef.current) return;
    setCopying(true);
    try {
      const dataUrl = await toPng(shareRef.current, { pixelRatio: 2 });
      const link = document.createElement("a");
      link.download = `git-wrapped-${data.username}-${data.year}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Failed to generate image:", err);
    } finally {
      setCopying(false);
    }
  }, [shareRef, data.username, data.year]);

  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-8">
      <h2 className="font-mono text-xs uppercase tracking-[3px] text-[#f97316] mb-6 flex items-center gap-3">
        Share Your Wrapped
        <span className="flex-1 h-px bg-[#2a2a3a]" />
      </h2>

      {/* Shareable card preview */}
      <div className="flex justify-center mb-6">
        <div
          ref={shareRef}
          className="bg-gradient-to-br from-[#12121a] via-[#1a1a26] to-[#0a0a0f] border border-[#2a2a3a] rounded-2xl p-8 w-full max-w-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <img
              src={data.avatarUrl}
              alt={data.username}
              className="w-10 h-10 rounded-full border-2 border-[#f97316]"
            />
            <div>
              <div className="font-bold text-sm">{data.username}</div>
              <div className="text-[#8a889a] text-xs font-mono">{data.year} Wrapped</div>
            </div>
          </div>

          <div className="text-center mb-6">
            <div className="text-5xl mb-2">{data.archetype.emoji}</div>
            <div className="text-[#f97316] font-bold text-lg">{data.archetype.name}</div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="bg-[#0a0a0f] rounded-lg p-3">
              <div className="font-mono text-lg font-bold text-[#f97316]">{data.totalCommits}</div>
              <div className="text-[#8a889a] text-[10px]">Commits</div>
            </div>
            <div className="bg-[#0a0a0f] rounded-lg p-3">
              <div className="font-mono text-lg font-bold text-[#f97316]">{data.longestStreak}</div>
              <div className="text-[#8a889a] text-[10px]">Day Streak</div>
            </div>
            <div className="bg-[#0a0a0f] rounded-lg p-3">
              <div className="font-mono text-lg font-bold text-[#f97316]">{data.totalRepos}</div>
              <div className="text-[#8a889a] text-[10px]">Repos</div>
            </div>
            <div className="bg-[#0a0a0f] rounded-lg p-3">
              <div className="font-mono text-lg font-bold text-[#f97316]">{data.languages[0]?.language || "—"}</div>
              <div className="text-[#8a889a] text-[10px]">Top Language</div>
            </div>
          </div>

          <div className="mt-4 text-center text-[#8a889a] text-[10px] font-mono">
            gitwrapped.dev
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap justify-center gap-4">
        <button
          onClick={handleDownload}
          disabled={copying}
          className="inline-flex items-center gap-2 bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold px-6 py-3 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
        >
          {copying ? "Generating..." : "📸 Download Image"}
        </button>
        <button
          onClick={() => {
            const url = window.location.href;
            navigator.clipboard.writeText(url);
          }}
          className="inline-flex items-center gap-2 border border-[#2a2a3a] hover:border-[#f97316] text-[#e8e6f0] font-semibold px-6 py-3 rounded-xl transition-colors cursor-pointer"
        >
          🔗 Copy Link
        </button>
      </div>
    </div>
  );
}
