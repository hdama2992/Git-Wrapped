"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { GitWrappedData } from "@/lib/types";
import { playTick } from "@/lib/audio";
import RobotMascot from "@/components/RobotMascot";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function StoryLanguages({ data }: { data: GitWrappedData }) {
  const languages = data.languages;
  const [expanded, setExpanded] = useState<string | null>(null);

  if (languages.length === 0) return <div className="h-full flex items-center justify-center text-[#8a889a]">No language data</div>;

  const topLang = languages[0];

  const handleToggle = (lang: string) => {
    playTick();
    setExpanded(expanded === lang ? null : lang);
  };

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative" onClick={(e) => e.stopPropagation()}>
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood="think" size={120} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-4"
      >
        You spoke in
      </motion.p>

      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 150 }}
        className="text-center mb-10"
      >
        <div className="font-[family-name:var(--font-playfair)] text-5xl md:text-7xl font-black" style={{ color: topLang.color }}>
          {topLang.language}
        </div>
        <p className="text-[#8a889a] text-sm mt-2 font-mono">was your #1 language</p>
      </motion.div>

      {/* Interactive bar chart */}
      <div className="w-full max-w-md space-y-1">
        {languages.map((lang, i) => {
          const isExpanded = expanded === lang.language;
          return (
            <motion.div
              key={lang.language}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + i * 0.1 }}
            >
              <button
                onClick={() => handleToggle(lang.language)}
                className="flex items-center gap-3 w-full py-1.5 cursor-pointer group"
              >
                <div
                  className="w-3 h-3 rounded-full shrink-0 transition-transform group-hover:scale-125"
                  style={{ backgroundColor: lang.color }}
                />
                <span className="text-sm w-24 truncate text-left group-hover:text-white transition-colors">{lang.language}</span>
                <div className="flex-1 h-3 bg-[#1a1a26] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ backgroundColor: lang.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${lang.percentage}%` }}
                    transition={{ delay: 0.8 + i * 0.1, duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <span className="font-mono text-xs text-[#8a889a] w-14 text-right">{lang.percentage}%</span>
                <motion.span
                  animate={{ rotate: isExpanded ? 180 : 0 }}
                  className="text-[#8a889a] text-xs"
                >
                  ▾
                </motion.span>
              </button>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden ml-6"
                  >
                    <div className="bg-[#1a1a26] border border-[#2a2a3a] rounded-lg p-3 mb-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[#8a889a] text-xs font-mono">Total code</span>
                        <span className="font-mono text-xs font-bold" style={{ color: lang.color }}>
                          {formatBytes(lang.bytes)}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: lang.color }} />
                        <span className="text-[#8a889a] text-[10px] font-mono">
                          {lang.percentage}% of your total codebase
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="text-[#8a889a]/50 text-[10px] font-mono mt-4"
      >
        tap a language for details
      </motion.p>
    </div>
  );
}
