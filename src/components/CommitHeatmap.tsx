"use client";

import { HeatmapDay } from "@/lib/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function getColor(count: number, max: number): string {
  if (count === 0) return "#1a1a26";
  const intensity = count / max;
  if (intensity > 0.75) return "#f97316";
  if (intensity > 0.5) return "#c2610f";
  if (intensity > 0.25) return "#7c3d0a";
  return "#3d1e05";
}

export default function CommitHeatmap({ data }: { data: HeatmapDay[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);

  // Group by weeks (columns)
  const firstDay = new Date(data[0]?.date || "2024-01-01");
  const startDayOfWeek = firstDay.getDay(); // 0 = Sunday

  // Build grid: 7 rows (days) x ~53 columns (weeks)
  const weeks: HeatmapDay[][] = [];
  let currentWeek: HeatmapDay[] = [];

  // Pad the first week
  for (let i = 0; i < startDayOfWeek; i++) {
    currentWeek.push({ date: "", count: -1 });
  }

  data.forEach((day) => {
    currentWeek.push(day);
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });
  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  const cellSize = 12;
  const gap = 2;
  const totalWidth = weeks.length * (cellSize + gap) + 40;

  return (
    <div className="bg-[#12121a] border border-[#2a2a3a] rounded-2xl p-8">
      <h2 className="font-mono text-xs uppercase tracking-[3px] text-[#f97316] mb-6 flex items-center gap-3">
        Commit Heatmap
        <span className="flex-1 h-px bg-[#2a2a3a]" />
      </h2>

      <div className="overflow-x-auto">
        <svg width={totalWidth} height={7 * (cellSize + gap) + 30} className="block">
          {/* Month labels */}
          {weeks.map((week, wi) => {
            const firstValidDay = week.find((d) => d.count >= 0);
            if (!firstValidDay || !firstValidDay.date) return null;
            const month = new Date(firstValidDay.date).getMonth();
            const dayOfMonth = new Date(firstValidDay.date).getDate();
            if (dayOfMonth > 7) return null;
            return (
              <text
                key={`month-${wi}`}
                x={40 + wi * (cellSize + gap)}
                y={10}
                className="fill-[#8a889a] text-[9px] font-mono"
              >
                {MONTHS[month]}
              </text>
            );
          })}

          {/* Day labels */}
          {["", "Mon", "", "Wed", "", "Fri", ""].map((day, i) => (
            <text
              key={`day-${i}`}
              x={0}
              y={22 + i * (cellSize + gap) + cellSize / 2}
              className="fill-[#8a889a] text-[9px] font-mono"
              dominantBaseline="middle"
            >
              {day}
            </text>
          ))}

          {/* Cells */}
          {weeks.map((week, wi) =>
            week.map((day, di) => {
              if (day.count < 0) return null;
              return (
                <rect
                  key={`${wi}-${di}`}
                  x={40 + wi * (cellSize + gap)}
                  y={18 + di * (cellSize + gap)}
                  width={cellSize}
                  height={cellSize}
                  rx={2}
                  fill={getColor(day.count, max)}
                  className="transition-colors hover:stroke-[#f97316] hover:stroke-1"
                >
                  <title>
                    {day.date}: {day.count} commit{day.count !== 1 ? "s" : ""}
                  </title>
                </rect>
              );
            })
          )}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 mt-4 text-[#8a889a] text-xs font-mono">
        <span>Less</span>
        {[0, 0.25, 0.5, 0.75, 1].map((intensity) => (
          <div
            key={intensity}
            className="w-3 h-3 rounded-sm"
            style={{ backgroundColor: getColor(intensity * max, max) }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}
