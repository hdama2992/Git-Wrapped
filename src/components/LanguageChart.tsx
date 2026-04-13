"use client";

import { motion } from "framer-motion";
import { LanguageBreakdown } from "@/lib/types";

export default function LanguageChart({ languages }: { languages: LanguageBreakdown[] }) {
  if (languages.length === 0) return null;

  const total = languages.reduce((sum, l) => sum + l.bytes, 0);

  // Build donut chart segments
  const radius = 80;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;
  let cumulativePercentage = 0;

  const segments = languages.map((lang) => {
    const percentage = lang.bytes / total;
    const offset = circumference * (1 - cumulativePercentage);
    const length = circumference * percentage;
    cumulativePercentage += percentage;
    return { ...lang, offset, length };
  });

  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-8">
      <h2 className="font-mono text-xs uppercase tracking-[3px] text-[#f97316] mb-6 flex items-center gap-3">
        Language Breakdown
        <span className="flex-1 h-px bg-[#2a2a3a]" />
      </h2>

      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Donut Chart */}
        <div className="relative">
          <svg width={220} height={220} viewBox="0 0 220 220">
            <circle
              cx={110}
              cy={110}
              r={radius}
              fill="none"
              stroke="#1a1a26"
              strokeWidth={strokeWidth}
            />
            {segments.map((seg, i) => (
              <motion.circle
                key={seg.language}
                cx={110}
                cy={110}
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={strokeWidth}
                strokeDasharray={`${seg.length} ${circumference - seg.length}`}
                strokeDashoffset={seg.offset}
                strokeLinecap="round"
                transform="rotate(-90 110 110)"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-bold text-[#f97316]">
              {languages[0]?.language}
            </span>
            <span className="text-[#8a889a] text-xs font-mono">top language</span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 space-y-3 w-full">
          {languages.map((lang, i) => (
            <motion.div
              key={lang.language}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-3"
            >
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: lang.color }}
              />
              <span className="text-sm flex-1">{lang.language}</span>
              <div className="flex-1 h-1.5 bg-[#1a1a26] rounded-full overflow-hidden max-w-32">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: lang.color }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${lang.percentage}%` }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.6 }}
                />
              </div>
              <span className="font-mono text-xs text-[#8a889a] w-12 text-right">
                {lang.percentage}%
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
