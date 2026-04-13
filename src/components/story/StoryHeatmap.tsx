"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { GitWrappedData } from "@/lib/types";
import { playTick } from "@/lib/audio";
import RobotMascot from "@/components/RobotMascot";

function getColor(count: number, max: number): string {
  if (count === 0) return "#1a1a26";
  const intensity = count / max;
  if (intensity > 0.75) return "#f97316";
  if (intensity > 0.5) return "#c2610f";
  if (intensity > 0.25) return "#7c3d0a";
  return "#3d1e05";
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

interface SelectedDay {
  date: string;
  count: number;
  x: number;
  y: number;
}

export default function StoryHeatmap({ data }: { data: GitWrappedData }) {
  const heatmap = data.heatmap;
  const max = Math.max(...heatmap.map((d) => d.count), 1);
  const totalDaysActive = heatmap.filter((d) => d.count > 0).length;
  const [selected, setSelected] = useState<SelectedDay | null>(null);

  const firstDay = new Date(heatmap[0]?.date || "2024-01-01");
  const startDayOfWeek = firstDay.getDay();
  const weeks: typeof heatmap[] = [];
  let currentWeek: typeof heatmap = [];

  for (let i = 0; i < startDayOfWeek; i++) {
    currentWeek.push({ date: "", count: -1 });
  }
  heatmap.forEach((day) => {
    currentWeek.push(day);
    if (currentWeek.length === 7) { weeks.push(currentWeek); currentWeek = []; }
  });
  if (currentWeek.length > 0) weeks.push(currentWeek);

  const cellSize = 10;
  const gap = 2;

  const handleCellClick = (day: { date: string; count: number }, x: number, y: number) => {
    if (day.count < 0 || !day.date) return;
    playTick();
    setSelected(selected?.date === day.date ? null : { date: day.date, count: day.count, x, y });
  };

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative" onClick={(e) => e.stopPropagation()}>
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood="point" size={120} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-4"
      >
        Your commit map
      </motion.p>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center mb-8"
      >
        <span className="font-mono text-3xl font-black text-[#f97316]">{totalDaysActive}</span>
        <span className="text-[#8a889a] text-lg ml-2">days you showed up</span>
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, duration: 0.6 }}
        className="overflow-x-auto max-w-full relative"
      >
        <svg width={weeks.length * (cellSize + gap) + 10} height={7 * (cellSize + gap) + 10} className="block mx-auto">
          {weeks.map((week, wi) =>
            week.map((day, di) => {
              if (day.count < 0) return null;
              const x = 5 + wi * (cellSize + gap);
              const y = 5 + di * (cellSize + gap);
              const isSelected = selected?.date === day.date;
              return (
                <g key={`${wi}-${di}`}>
                  <motion.rect
                    x={x}
                    y={y}
                    width={cellSize}
                    height={cellSize}
                    rx={2}
                    fill={getColor(day.count, max)}
                    stroke={isSelected ? "#ffffff" : "transparent"}
                    strokeWidth={isSelected ? 1.5 : 0}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 + (wi * 7 + di) * 0.002 }}
                    className="cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); handleCellClick(day, x, y); }}
                    whileHover={{ scale: 1.8 }}
                  />
                </g>
              );
            })
          )}
        </svg>

        {/* Tooltip */}
        <AnimatePresence>
          {selected && (
            <motion.div
              initial={{ opacity: 0, y: 5, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 5, scale: 0.9 }}
              transition={{ duration: 0.15 }}
              className="absolute z-50 pointer-events-none"
              style={{
                left: Math.min(selected.x, weeks.length * (cellSize + gap) - 120),
                top: selected.y - 52,
              }}
            >
              <div className="bg-[#1a1a26] border border-[#f97316]/40 rounded-lg px-3 py-2 shadow-lg shadow-black/50 whitespace-nowrap">
                <p className="text-[#f97316] font-mono text-xs font-bold">{selected.count} commit{selected.count !== 1 ? "s" : ""}</p>
                <p className="text-[#8a889a] text-[10px]">{formatDate(selected.date)}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="flex items-center gap-2 mt-6 text-[#8a889a] text-xs font-mono"
      >
        <span>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((i) => (
          <div key={i} className="w-3 h-3 rounded-sm" style={{ backgroundColor: getColor(i * max, max) }} />
        ))}
        <span>More</span>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="text-[#8a889a]/50 text-[10px] font-mono mt-3"
      >
        tap any day to explore
      </motion.p>
    </div>
  );
}
