import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PeriodKey, SalesPoint } from '../data/dashboardData';

interface SalesSplineChartProps {
  points: SalesPoint[];
  quarterLabel: PeriodKey;
  editMode: boolean;
  replayKey: number;
  onUpdatePoint: (index: number, newValue: number) => void;
  onApplyPreset: (preset: 'figma' | 'growth' | 'wave' | 'random') => void;
}

interface Coord {
  x: number;
  y: number;
  point: SalesPoint;
}

function buildSmoothSplinePath(coords: Coord[], minY: number, maxY: number): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;

  const clampY = (y: number) => Math.max(minY, Math.min(maxY, y));
  const tension = 0.5;
  let d = `M ${coords[0].x.toFixed(2)} ${coords[0].y.toFixed(2)}`;

  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)];
    const p1 = coords[i];
    const p2 = coords[i + 1];
    const p3 = coords[Math.min(coords.length - 1, i + 2)];

    const cp1x = p1.x + ((p2.x - p0.x) / 6) * tension * 2;
    const cp1y = clampY(p1.y + ((p2.y - p0.y) / 6) * tension * 2);
    const cp2x = p2.x - ((p3.x - p1.x) / 6) * tension * 2;
    const cp2y = clampY(p2.y - ((p3.y - p1.y) / 6) * tension * 2);

    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
  }

  return d;
}

export const SalesSplineChart: React.FC<SalesSplineChartProps> = ({
  points,
  quarterLabel,
  editMode,
  replayKey,
  onUpdatePoint,
  onApplyPreset,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);
  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [dashLength, setDashLength] = useState<number | null>(null);
  const [drawn, setDrawn] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const svgWidth = 1080;
  const svgHeight = 310;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 34;

  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const yTicks = [100, 75, 50, 25, 0];
  const isAll = quarterLabel === 'ALL';

  const coords: Coord[] = useMemo(() => {
    const count = Math.max(1, points.length - 1);
    return points.map((point, index) => {
      const x = padLeft + (index / count) * plotWidth;
      const y = padTop + ((100 - point.value) / 100) * plotHeight;
      return { x, y, point };
    });
  }, [points, plotWidth, plotHeight]);

  const pathData = useMemo(
    () => buildSmoothSplinePath(coords, padTop, padTop + plotHeight),
    [coords, plotHeight]
  );

  const areaPath = useMemo(() => {
    if (coords.length === 0) return '';
    const baseY = (padTop + plotHeight).toFixed(2);
    return `${pathData} L ${coords[coords.length - 1].x.toFixed(2)} ${baseY} L ${coords[0].x.toFixed(2)} ${baseY} Z`;
  }, [coords, pathData, plotHeight]);

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    const len = el.getTotalLength();
    setDashLength(len);
    setDrawn(false);
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => setDrawn(true));
    });
    const clearTimer = window.setTimeout(() => {
      setDashLength(null);
    }, 1250);
    return () => {
      cancelAnimationFrame(id);
      window.clearTimeout(clearTimer);
    };
  }, [replayKey, quarterLabel]);

  const activeIdx = draggingIdx ?? hoveredIdx ?? pinnedIdx;
  const activeCoord = activeIdx !== null ? coords[activeIdx] : null;

  const getClosestIndexFromClientX = (clientX: number): number => {
    const svg = svgRef.current;
    if (!svg) return 0;
    const rect = svg.getBoundingClientRect();
    const relX = ((clientX - rect.left) / rect.width) * svgWidth;
    let closest = 0;
    let minDist = Infinity;
    coords.forEach((c, idx) => {
      const dist = Math.abs(c.x - relX);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    return closest;
  };

  const getValueFromClientY = (clientY: number): number => {
    const svg = svgRef.current;
    if (!svg) return 50;
    const rect = svg.getBoundingClientRect();
    const relY = ((clientY - rect.top) / rect.height) * svgHeight;
    const clampedY = Math.max(padTop, Math.min(padTop + plotHeight, relY));
    return Math.round(100 - ((clampedY - padTop) / plotHeight) * 100);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const idx = getClosestIndexFromClientX(e.clientX);
    if (editMode) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDraggingIdx(idx);
      setHoveredIdx(idx);
      onUpdatePoint(idx, getValueFromClientY(e.clientY));
    } else {
      setPinnedIdx((prev) => (prev === idx ? null : idx));
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingIdx !== null && editMode) {
      onUpdatePoint(draggingIdx, getValueFromClientY(e.clientY));
      return;
    }
    setHoveredIdx(getClosestIndexFromClientX(e.clientX));
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (draggingIdx !== null) {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      setDraggingIdx(null);
    }
  };

  const tooltipLeftPct = activeCoord
    ? Math.min(88, Math.max(12, (activeCoord.x / svgWidth) * 100))
    : 50;

  return (
    <section className="chart-section" aria-label={`${quarterLabel} Sales Trend Chart`}>
      <div className="chart-toolbar">
        <div className="chart-legend">
          <span className="legend-item">
            <span className="legend-swatch" />
            <span>
              {isAll
                ? 'Consolidated FY 2026 Velocity Index (Q1 – Q4)'
                : `${quarterLabel} Sales Velocity Index (0–100)`}
            </span>
          </span>
          {editMode && !isAll && (
            <div className="chart-presets">
              <button type="button" className="preset-pill" onClick={() => onApplyPreset('figma')}>
                Figma Q1
              </button>
              <button type="button" className="preset-pill" onClick={() => onApplyPreset('growth')}>
                Growth
              </button>
              <button type="button" className="preset-pill" onClick={() => onApplyPreset('wave')}>
                Wave
              </button>
              <button type="button" className="preset-pill" onClick={() => onApplyPreset('random')}>
                Randomize
              </button>
            </div>
          )}
        </div>
        <span>
          {editMode
            ? draggingIdx !== null
              ? `Dragging ${points[draggingIdx].fullDate}: ${points[draggingIdx].value}`
              : 'Drag any blue node up or down to reshape the curve'
            : activeCoord
              ? `Selected: ${activeCoord.point.fullDate} • Index ${activeCoord.point.value}`
              : 'Hover or click any point to inspect daily revenue'}
        </span>
      </div>

      <div className="chart-container">
        {activeCoord && (
          <div className="chart-tooltip" style={{ left: `${tooltipLeftPct}%` }}>
            <div className="chart-tooltip-date">{activeCoord.point.fullDate}</div>
            <div className="chart-tooltip-row">
              <span>Sales Index</span>
              <strong>{activeCoord.point.value} / 100</strong>
            </div>
            <div className="chart-tooltip-row">
              <span>Revenue</span>
              <strong>${activeCoord.point.revenue.toLocaleString()}</strong>
            </div>
            <div className="chart-tooltip-row">
              <span>Deals Closed</span>
              <strong>{activeCoord.point.dealsClosed}</strong>
            </div>
          </div>
        )}

        <svg
          ref={svgRef}
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          width="100%"
          style={{
            display: 'block',
            overflow: 'visible',
            cursor: editMode ? (draggingIdx !== null ? 'grabbing' : 'ns-resize') : 'crosshair',
            touchAction: editMode ? 'none' : 'auto',
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            if (draggingIdx === null) setHoveredIdx(null);
          }}
        >
          <defs>
            <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b2df5" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#8b2df5" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = padTop + ((100 - tick) / 100) * plotHeight;
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={padLeft + plotWidth}
                  y2={y}
                  stroke="#b9bec8"
                  strokeWidth={tick === 0 || tick === 100 ? 1.2 : 0.9}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fontWeight="600"
                  fill="#1f2937"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {coords.map((c, idx) => {
            const isQuarterBoundary = isAll && idx % 7 === 0;
            return (
              <g key={c.point.id}>
                <line
                  x1={c.x}
                  y1={padTop}
                  x2={c.x}
                  y2={padTop + plotHeight}
                  stroke={isQuarterBoundary ? '#94a3b8' : '#c7ccd5'}
                  strokeWidth={
                    idx === 0 || idx === coords.length - 1 || isQuarterBoundary ? 1.25 : 0.85
                  }
                  strokeDasharray={isQuarterBoundary && idx > 0 ? '4 3' : undefined}
                />
                <text
                  x={c.x}
                  y={padTop + plotHeight + 18}
                  textAnchor="middle"
                  fontSize={isQuarterBoundary ? '11' : '10'}
                  fontWeight={activeIdx === idx || isQuarterBoundary ? '700' : '600'}
                  fill={activeIdx === idx || isQuarterBoundary ? '#8b2df5' : '#1f2937'}
                >
                  {c.point.label}
                </text>
              </g>
            );
          })}

          <path
            d={areaPath}
            fill="url(#salesAreaGrad)"
            style={{
              opacity: dashLength !== null && !drawn ? 0 : 1,
              transition: 'opacity 0.9s ease 0.2s',
            }}
          />

          {activeCoord && (
            <line
              x1={activeCoord.x}
              y1={padTop}
              x2={activeCoord.x}
              y2={padTop + plotHeight}
              stroke="#8b2df5"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
          )}

          <path
            ref={pathRef}
            d={pathData}
            fill="none"
            stroke="#8b2df5"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={dashLength !== null ? dashLength : undefined}
            strokeDashoffset={dashLength !== null ? (drawn ? 0 : dashLength) : undefined}
            style={{
              transition:
                dashLength !== null
                  ? 'stroke-dashoffset 1.15s cubic-bezier(0.22, 1, 0.36, 1)'
                  : undefined,
            }}
          />

          {coords.map((c, idx) => {
            const isActive = activeIdx === idx;
            const nodeR = isActive ? 6.5 : editMode ? 4.8 : 3.6;
            return (
              <g key={`${replayKey}-${quarterLabel}-${c.point.id}`}>
                {isActive && (
                  <circle
                    cx={c.x}
                    cy={c.y}
                    r={11}
                    fill="rgba(139, 45, 245, 0.16)"
                    className="node-pulse-ring"
                  />
                )}
                <circle
                  cx={c.x}
                  cy={c.y}
                  r={nodeR}
                  fill={isActive ? '#8b2df5' : '#98b9e8'}
                  stroke={isActive ? '#ffffff' : editMode ? '#8b2df5' : '#6c97d8'}
                  strokeWidth={isActive ? 2.2 : editMode ? 1.4 : 0.8}
                  className="chart-node-pop"
                  style={{
                    animationDelay: `${idx * 22}ms`,
                    transition: draggingIdx === idx ? 'none' : 'r 0.14s ease, fill 0.14s ease',
                  }}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </section>
  );
};
