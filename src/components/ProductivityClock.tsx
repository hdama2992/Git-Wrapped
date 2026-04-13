"use client";

import { motion } from "framer-motion";
import { ProductivityHour } from "@/lib/types";

export default function ProductivityClock({ hours }: { hours: ProductivityHour[] }) {
  const max = Math.max(...hours.map((h) => h.count), 1);
  const peakHour = hours.reduce((a, b) => (a.count > b.count ? a : b));

  const centerX = 130;
  const centerY = 130;
  const innerRadius = 50;
  const maxBarHeight = 60;

  const getTimeLabel = (hour: number): string => {
    if (hour === 0) return "12a";
    if (hour < 12) return `${hour}a`;
    if (hour === 12) return "12p";
    return `${hour - 12}p`;
  };

  const getPersonality = (): string => {
    if (peakHour.hour >= 22 || peakHour.hour <= 4) return "🌙 Night Owl";
    if (peakHour.hour >= 5 && peakHour.hour <= 8) return "🌅 Early Bird";
    if (peakHour.hour >= 9 && peakHour.hour <= 17) return "☀️ 9-to-5er";
    return "🌆 Evening Coder";
  };

  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-8">
      <h2 className="font-mono text-xs uppercase tracking-[3px] text-[#f97316] mb-6 flex items-center gap-3">
        Productivity Clock
        <span className="flex-1 h-px bg-[#2a2a3a]" />
      </h2>

      <div className="flex flex-col md:flex-row items-center gap-8">
        <svg width={260} height={260} viewBox="0 0 260 260">
          {/* Background circle */}
          <circle cx={centerX} cy={centerY} r={innerRadius + maxBarHeight + 5} fill="none" stroke="#1a1a26" strokeWidth={1} />
          <circle cx={centerX} cy={centerY} r={innerRadius} fill="none" stroke="#1a1a26" strokeWidth={1} />

          {/* Bars */}
          {hours.map((h, i) => {
            const angle = (i / 24) * 360 - 90;
            const barHeight = (h.count / max) * maxBarHeight;
            const radians = (angle * Math.PI) / 180;
            const x1 = centerX + innerRadius * Math.cos(radians);
            const y1 = centerY + innerRadius * Math.sin(radians);
            const x2 = centerX + (innerRadius + barHeight) * Math.cos(radians);
            const y2 = centerY + (innerRadius + barHeight) * Math.sin(radians);

            const opacity = h.count / max;

            return (
              <motion.line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke="#f97316"
                strokeWidth={6}
                strokeLinecap="round"
                opacity={Math.max(0.15, opacity)}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
              >
                <title>{getTimeLabel(h.hour)}: {h.count} commits</title>
              </motion.line>
            );
          })}

          {/* Hour labels at 12, 3, 6, 9 positions */}
          {[0, 6, 12, 18].map((hour) => {
            const angle = (hour / 24) * 360 - 90;
            const radians = (angle * Math.PI) / 180;
            const labelRadius = innerRadius + maxBarHeight + 18;
            const x = centerX + labelRadius * Math.cos(radians);
            const y = centerY + labelRadius * Math.sin(radians);
            return (
              <text
                key={hour}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-[#8a889a] text-[10px] font-mono"
              >
                {getTimeLabel(hour)}
              </text>
            );
          })}

          {/* Center text */}
          <text x={centerX} y={centerY - 6} textAnchor="middle" className="fill-[#f97316] text-sm font-bold font-mono">
            {getTimeLabel(peakHour.hour)}
          </text>
          <text x={centerX} y={centerY + 10} textAnchor="middle" className="fill-[#8a889a] text-[9px] font-mono">
            peak hour
          </text>
        </svg>

        <div className="text-center md:text-left">
          <div className="text-3xl mb-2">{getPersonality()}</div>
          <p className="text-[#8a889a] text-sm leading-relaxed max-w-xs">
            Your most productive hour is <span className="text-[#f97316] font-mono font-bold">{getTimeLabel(peakHour.hour)}</span> with{" "}
            <span className="text-[#f97316] font-mono font-bold">{peakHour.count}</span> commits this year.
          </p>
        </div>
      </div>
    </div>
  );
}
