"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { GitWrappedData } from "@/lib/types";
import { playTick } from "@/lib/audio";
import RobotMascot from "@/components/RobotMascot";

export default function StoryClock({ data }: { data: GitWrappedData }) {
  const hours = data.productivityClock;
  const max = Math.max(...hours.map((h) => h.count), 1);
  const peakHour = hours.reduce((a, b) => (a.count > b.count ? a : b));
  const [selectedHour, setSelectedHour] = useState<number | null>(null);

  const centerX = 140;
  const centerY = 140;
  const innerRadius = 50;
  const maxBarHeight = 65;

  const getTimeLabel = (hour: number): string => {
    if (hour === 0) return "12am";
    if (hour < 12) return `${hour}am`;
    if (hour === 12) return "12pm";
    return `${hour - 12}pm`;
  };

  const getPersonality = (): { emoji: string; label: string } => {
    if (peakHour.hour >= 22 || peakHour.hour <= 4) return { emoji: "🌙", label: "Night Owl" };
    if (peakHour.hour >= 5 && peakHour.hour <= 8) return { emoji: "🌅", label: "Early Bird" };
    if (peakHour.hour >= 9 && peakHour.hour <= 17) return { emoji: "☀️", label: "9-to-5er" };
    return { emoji: "🌆", label: "Evening Coder" };
  };

  const personality = getPersonality();

  const handleHourClick = (hour: number) => {
    playTick();
    setSelectedHour(selectedHour === hour ? null : hour);
  };

  const selectedData = selectedHour !== null ? hours.find((h) => h.hour === selectedHour) : null;

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative" onClick={(e) => e.stopPropagation()}>
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood={personality.label === "Night Owl" ? "sleepy" : "energetic"} size={120} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-3"
      >
        When you code
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center mb-6"
      >
        <span className="text-5xl">{personality.emoji}</span>
        <p className="font-[family-name:var(--font-playfair)] text-2xl font-bold text-[#f97316] mt-2">{personality.label}</p>
      </motion.div>

      <motion.svg
        width={280} height={280} viewBox="0 0 280 280"
        initial={{ opacity: 0, rotate: -30 }}
        animate={{ opacity: 1, rotate: 0 }}
        transition={{ delay: 0.5, duration: 0.8 }}
      >
        <circle cx={centerX} cy={centerY} r={innerRadius + maxBarHeight + 5} fill="none" stroke="#1a1a26" strokeWidth={1} />
        <circle cx={centerX} cy={centerY} r={innerRadius} fill="none" stroke="#1a1a26" strokeWidth={1} />

        {hours.map((h, i) => {
          const angle = (i / 24) * 360 - 90;
          const barHeight = (h.count / max) * maxBarHeight;
          const radians = (angle * Math.PI) / 180;
          const x1 = centerX + innerRadius * Math.cos(radians);
          const y1 = centerY + innerRadius * Math.sin(radians);
          const x2 = centerX + (innerRadius + barHeight) * Math.cos(radians);
          const y2 = centerY + (innerRadius + barHeight) * Math.sin(radians);
          const isSelected = selectedHour === i;
          const isPeak = i === peakHour.hour;

          return (
            <motion.line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={isSelected ? "#ffffff" : isPeak ? "#ffffff" : "#f97316"}
              strokeWidth={isSelected ? 9 : 7}
              strokeLinecap="round"
              opacity={isSelected ? 1 : Math.max(0.15, h.count / max)}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.6 + i * 0.04, duration: 0.3 }}
              className="cursor-pointer"
              onClick={(e) => { e.stopPropagation(); handleHourClick(i); }}
            />
          );
        })}

        {[0, 6, 12, 18].map((hour) => {
          const angle = (hour / 24) * 360 - 90;
          const radians = (angle * Math.PI) / 180;
          const r = innerRadius + maxBarHeight + 18;
          return (
            <text key={hour} x={centerX + r * Math.cos(radians)} y={centerY + r * Math.sin(radians)}
              textAnchor="middle" dominantBaseline="middle" className="fill-[#8a889a] text-[10px] font-mono">
              {getTimeLabel(hour)}
            </text>
          );
        })}

        {/* Center display: selected or peak */}
        <text x={centerX} y={centerY - 6} textAnchor="middle" className="fill-[#f97316] text-base font-bold font-mono">
          {selectedHour !== null ? getTimeLabel(selectedHour) : getTimeLabel(peakHour.hour)}
        </text>
        <text x={centerX} y={centerY + 12} textAnchor="middle" className="fill-[#8a889a] text-[10px] font-mono">
          {selectedHour !== null ? `${selectedData?.count ?? 0} commits` : "peak hour"}
        </text>
      </motion.svg>

      {/* Detail tooltip for selected hour */}
      <AnimatePresence>
        {selectedHour !== null && selectedData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-[#1a1a26] border border-[#f97316]/30 rounded-xl px-5 py-3 mt-2 text-center"
          >
            <p className="font-mono text-sm">
              <span className="text-[#f97316] font-bold">{selectedData.count}</span>
              <span className="text-[#8a889a]"> commits at </span>
              <span className="text-white font-bold">{getTimeLabel(selectedHour)}</span>
            </p>
            <p className="text-[#8a889a] text-[10px] font-mono mt-1">
              {Math.round((selectedData.count / data.totalCommits) * 100)}% of all commits
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {selectedHour === null && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="text-[#8a889a] text-sm mt-4 font-mono text-center"
        >
          <span className="text-[#f97316] font-bold">{peakHour.count}</span> commits at{" "}
          <span className="text-[#f97316] font-bold">{getTimeLabel(peakHour.hour)}</span>
          <br />
          <span className="text-[#8a889a]/50 text-[10px]">tap any bar to explore</span>
        </motion.p>
      )}
    </div>
  );
}
