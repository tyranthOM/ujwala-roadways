"use client";

import { useState } from "react";
import { formatDisplayDate } from "@/lib/dates";
import { formatINR, type DailyPendingPoint } from "@/lib/money";

interface DailyPendingChartProps {
  points: DailyPendingPoint[];
  monthLabel: string;
}

export function DailyPendingChart({
  points,
  monthLabel,
}: DailyPendingChartProps) {
  const [hovered, setHovered] = useState<DailyPendingPoint | null>(null);

  const maxPending = points.reduce(
    (max, item) => (item.pending > max ? item.pending : max),
    0
  );

  const svgWidth = 840;
  const svgHeight = 200;
  const padLeft = 12;
  const padRight = 12;
  const padTop = 18;
  const padBottom = 28;
  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;
  const barSlot = points.length > 0 ? plotWidth / points.length : plotWidth;
  const barWidth = Math.max(6, Math.min(20, barSlot - 4));

  return (
    <section className="border border-slate-200 rounded-md bg-white p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Daily pending by bill date ({monthLabel})
          </h2>
          <p className="text-xs text-slate-500">
            Hover any day bar to inspect pending total
          </p>
        </div>

        <div className="min-h-[28px] flex items-center text-sm">
          {hovered ? (
            <div className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-md text-slate-800">
              <span className="font-medium tabular-nums">
                {formatDisplayDate(hovered.date)}
              </span>
              <span className="mx-2 text-slate-300">|</span>
              <span className="font-semibold text-[#2d7a5e] tabular-nums">
                {formatINR(hovered.pending)}
              </span>
              {hovered.billCount > 0 && (
                <span className="ml-2 text-xs text-slate-500">
                  ({hovered.billCount}{" "}
                  {hovered.billCount === 1 ? "bill" : "bills"})
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-slate-400">
              {maxPending === 0
                ? "No pending amounts in this month"
                : `Peak day: ${formatINR(maxPending)}`}
            </span>
          )}
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full min-w-[560px] h-48 select-none"
          role="img"
          aria-label={`Daily pending amounts bar chart for ${monthLabel}`}
        >
          <line
            x1={padLeft}
            y1={padTop + plotHeight}
            x2={svgWidth - padRight}
            y2={padTop + plotHeight}
            stroke="#e2e8f0"
            strokeWidth="1"
          />

          {points.map((point, index) => {
            const xCenter = padLeft + barSlot * index + barSlot / 2;
            const x = xCenter - barWidth / 2;
            const ratio = maxPending > 0 ? point.pending / maxPending : 0;
            const height =
              point.pending > 0 ? Math.max(4, ratio * plotHeight) : 2;
            const y = padTop + plotHeight - height;
            const isHovered = hovered?.date === point.date;
            const showDayLabel =
              point.day === 1 ||
              point.day % 5 === 0 ||
              point.day === points.length;

            return (
              <g
                key={point.date}
                onMouseEnter={() => setHovered(point)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(point)}
                onBlur={() => setHovered(null)}
                tabIndex={0}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={padLeft + barSlot * index}
                  y={padTop}
                  width={barSlot}
                  height={plotHeight}
                  fill="transparent"
                />
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={height}
                  rx={2}
                  fill={
                    point.pending > 0
                      ? isHovered
                        ? "#23614a"
                        : "#2d7a5e"
                      : "#e2e8f0"
                  }
                />
                {showDayLabel && (
                  <text
                    x={xCenter}
                    y={svgHeight - 8}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#64748b"
                  >
                    {point.day}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
}
