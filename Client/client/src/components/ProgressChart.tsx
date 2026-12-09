"use client";

import React, { useState, useMemo } from "react";
import { BarChart2, ChevronDown } from "lucide-react";
import { Problem } from "../types";

interface ProgressChartProps {
  problems?: Problem[];
}

interface DataPoint {
  date: Date;
  label: string;
  count: number;
  dailyNew: number;
  x: number;
  y: number;
}

export default function ProgressChart({ problems = [] }: ProgressChartProps) {
  const [timeframe, setTimeframe] = useState<"7d" | "30d" | "all">("30d");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<DataPoint | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  const timeframeLabels: Record<"7d" | "30d" | "all", string> = {
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    all: "All Time",
  };

  // Dimensions of SVG canvas
  const svgWidth = 470;
  const svgHeight = 180;
  const padLeft = 32;
  const padRight = 16;
  const padTop = 24;
  const padBottom = 24;
  const chartWidth = svgWidth - padLeft - padRight;
  const chartHeight = svgHeight - padTop - padBottom;

  // Process problems to generate dynamic chart points
  const { points, maxVal, pathD, areaD, yTicks } = useMemo(() => {
    if (!isMounted) {
      return {
        points: [],
        maxVal: 5,
        pathD: "",
        areaD: "",
        yTicks: [5, 4, 3, 2, 0],
      };
    }

    // Collect all solved problems with valid dates
    const solvedList = problems
      .filter((p) => p.status === "Solved")
      .map((p) => {
        const rawDate = p.solvedAt || p.updatedAt || p.createdAt;
        const d = rawDate ? new Date(rawDate) : new Date();
        return isNaN(d.getTime()) ? new Date() : d;
      })
      .sort((a, b) => a.getTime() - b.getTime());

    const now = new Date();
    const bucketsCount = timeframe === "7d" ? 7 : timeframe === "30d" ? 6 : 6;
    const bucketDates: Date[] = [];

    if (timeframe === "7d") {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i);
        d.setHours(23, 59, 59, 999);
        bucketDates.push(d);
      }
    } else if (timeframe === "30d") {
      const step = 5;
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(d.getDate() - i * step);
        d.setHours(23, 59, 59, 999);
        bucketDates.push(d);
      }
    } else {
      // All time: from earliest problem date to now
      const earliest =
        solvedList.length > 0 ? solvedList[0] : new Date(now.getTime() - 30 * 86400000);
      const totalSpan = Math.max(1, now.getTime() - earliest.getTime());
      const stepMs = totalSpan / 5;
      for (let i = 0; i < 6; i++) {
        bucketDates.push(new Date(earliest.getTime() + i * stepMs));
      }
    }

    // Calculate cumulative and daily solved count for each bucket date
    const rawPoints = bucketDates.map((date, idx) => {
      const prevDate = idx > 0 ? bucketDates[idx - 1] : new Date(0);
      const cumulative = solvedList.filter((d) => d <= date).length;
      const dailyNew = solvedList.filter((d) => d > prevDate && d <= date).length;

      const label = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });

      return {
        date,
        label,
        count: cumulative,
        dailyNew,
      };
    });

    const highest = Math.max(...rawPoints.map((p) => p.count), 1);
    const calculatedMax = Math.max(5, Math.ceil(highest / 5) * 5);

    // Map to coordinates
    const mappedPoints: DataPoint[] = rawPoints.map((pt, i) => {
      const x = padLeft + (i / (rawPoints.length - 1)) * chartWidth;
      const y = padTop + chartHeight - (pt.count / calculatedMax) * chartHeight;
      return {
        ...pt,
        x: Math.round(x),
        y: Math.round(y),
      };
    });

    // Build smooth curve path
    let pD = "";
    if (mappedPoints.length > 0) {
      pD = `M ${mappedPoints[0].x} ${mappedPoints[0].y}`;
      for (let i = 1; i < mappedPoints.length; i++) {
        const prev = mappedPoints[i - 1];
        const curr = mappedPoints[i];
        const cp1x = prev.x + (curr.x - prev.x) / 2;
        const cp1y = prev.y;
        const cp2x = prev.x + (curr.x - prev.x) / 2;
        const cp2y = curr.y;
        pD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
      }
    }

    const lastX = mappedPoints[mappedPoints.length - 1]?.x || svgWidth - padRight;
    const firstX = mappedPoints[0]?.x || padLeft;
    const bottomY = padTop + chartHeight;
    const aD = `${pD} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;

    const ticks = [
      calculatedMax,
      Math.round(calculatedMax * 0.75),
      Math.round(calculatedMax * 0.5),
      Math.round(calculatedMax * 0.25),
      0,
    ];

    return {
      points: mappedPoints,
      maxVal: calculatedMax,
      pathD: pD,
      areaD: aD,
      yTicks: ticks,
    };
  }, [problems, timeframe, isMounted]);

  return (
    <div className="bg-[#111726] border border-[#1d263b] rounded-2xl p-5 flex flex-col justify-between hover:border-[#2b3957] transition-all shadow-sm h-full relative">
      {/* Chart Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2.5">
          <div className="text-[#b4f435]">
            <BarChart2 className="w-4 h-4" />
          </div>
          <h3 className="text-sm font-semibold text-white">Your Progress</h3>
          <span className="text-[11px] text-zinc-500 font-medium hidden sm:inline">
            (Live runtime tracking)
          </span>
        </div>

        {/* Timeframe Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151c2e] border border-[#232f47] text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer"
          >
            <span>{timeframeLabels[timeframe]}</span>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-1.5 w-32 bg-[#141c2e] border border-[#263452] rounded-xl shadow-xl z-20 overflow-hidden text-xs">
              {(["7d", "30d", "all"] as const).map((key) => (
                <button
                  key={key}
                  onClick={() => {
                    setTimeframe(key);
                    setIsDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 transition ${
                    timeframe === key
                      ? "bg-[#b4f435] text-black font-semibold"
                      : "text-zinc-300 hover:bg-[#1a253e]"
                  }`}
                >
                  {timeframeLabels[key]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SVG Line Chart */}
      <div className="relative w-full h-48 sm:h-52 mt-1 select-none">
        {/* Tooltip */}
        {hoveredPoint && (
          <div
            className="absolute z-30 pointer-events-none transform -translate-x-1/2 -translate-y-full px-2.5 py-1.5 rounded-lg bg-[#0e1424] border border-[#2b3a5a] text-white shadow-xl text-center"
            style={{
              left: `${(hoveredPoint.x / svgWidth) * 100}%`,
              top: `${(hoveredPoint.y / svgHeight) * 100 - 8}%`,
            }}
          >
            <div className="text-[10px] text-zinc-400 font-mono">
              {hoveredPoint.label}
            </div>
            <div className="text-xs font-bold text-[#b4f435]">
              {hoveredPoint.count} solved
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-full overflow-visible"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="dynamicChartGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#b4f435" stopOpacity="0.28" />
              <stop offset="60%" stopColor="#b4f435" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#b4f435" stopOpacity="0" />
            </linearGradient>

            <filter id="dynamicGlowEffect" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Horizontal Grid lines & Y-axis labels */}
          {yTicks.map((tick, i) => {
            const yPos = padTop + (i / (yTicks.length - 1)) * chartHeight;
            return (
              <g key={i}>
                <line
                  x1={padLeft}
                  y1={yPos}
                  x2={svgWidth - padRight}
                  y2={yPos}
                  stroke="#1c263c"
                  strokeWidth="1"
                  strokeDasharray={i === yTicks.length - 1 ? undefined : "3 3"}
                />
                <text
                  x={padLeft - 8}
                  y={yPos + 3}
                  fill="#64748b"
                  fontSize="9.5"
                  textAnchor="end"
                  fontFamily="sans-serif"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* Fill Area */}
          {areaD && <path d={areaD} fill="url(#dynamicChartGlow)" />}

          {/* Line Path */}
          {pathD && (
            <path
              d={pathD}
              fill="none"
              stroke="#b4f435"
              strokeWidth="2.5"
              strokeLinecap="round"
              filter="url(#dynamicGlowEffect)"
            />
          )}

          {/* Interactive Data Points */}
          {points.map((pt, i) => (
            <g key={i}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                fill="#b4f435"
                stroke="#0d121f"
                strokeWidth="2.5"
                className="transition-all duration-150 cursor-pointer hover:r-6"
                onMouseEnter={() => setHoveredPoint(pt)}
                onMouseLeave={() => setHoveredPoint(null)}
              />
            </g>
          ))}
        </svg>

        {/* X Axis Labels */}
        <div className="flex justify-between pl-8 pr-4 text-[10px] text-zinc-500 font-medium mt-1">
          {points.map((pt, i) => (
            <span key={i} className="truncate">
              {pt.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
