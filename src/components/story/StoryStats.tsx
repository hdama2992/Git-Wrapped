"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { GitWrappedData } from "@/lib/types";
import { playTick } from "@/lib/audio";
import RobotMascot from "@/components/RobotMascot";

function CountUp({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const steps = Math.min(target, 60);
    const increment = target / steps;
    const stepDuration = duration / steps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
        playTick();
      }
    }, stepDuration);

    return () => clearInterval(timer);
  }, [target, duration]);

  return <>{count.toLocaleString()}</>;
}

export default function StoryStats({ data }: { data: GitWrappedData }) {
  const stats = [
    { label: "commits pushed", value: data.totalCommits, emoji: "🔥", color: "#f97316" },
    { label: "repos touched", value: data.totalRepos, emoji: "📁", color: "#3b82f6" },
    { label: "day streak", value: data.longestStreak, emoji: "⚡", color: "#22c55e" },
    { label: "languages used", value: data.languages.length, emoji: "🌐", color: "#8b5cf6" },
  ];

  return (
    <div className="h-full flex flex-col items-center justify-center px-6 relative">
      <div className="absolute bottom-16 right-4 z-20 md:bottom-20 md:right-10">
        <RobotMascot mood="surprised" size={120} />
      </div>

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-[#8a889a] text-sm font-mono uppercase tracking-[4px] mb-12"
      >
        The numbers
      </motion.p>

      <div className="grid grid-cols-1 gap-8 max-w-sm w-full">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.2, type: "spring", stiffness: 100 }}
            className="flex items-center gap-5"
          >
            <span className="text-4xl">{stat.emoji}</span>
            <div>
              <div className="font-mono text-4xl md:text-5xl font-black" style={{ color: stat.color }}>
                <CountUp target={stat.value} duration={1500 + i * 300} />
              </div>
              <div className="text-[#8a889a] text-sm mt-1">{stat.label}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
