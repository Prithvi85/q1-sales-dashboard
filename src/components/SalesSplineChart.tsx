import React, { useMemo, useState } from 'react';
import { SalesPoint } from '../data/dashboardData';

interface SalesSplineChartProps {
  points: SalesPoint[];
  quarterLabel: string;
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

export const SalesSplineChart: React.FC<SalesSplineChartProps> = ({ points, quarterLabel }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [pinnedIdx, setPinnedIdx] = useState<number | null>(null);

  const svgWidth = 1080;
  const svgHeight = 310;
  const padLeft = 36;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 34;

  const plotWidth = svgWidth - padLeft - padRight;
  const plotHeight = svgHeight - padTop - padBottom;

  const yTicks = [100, 75, 50, 25, 0];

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

  const activeIdx = hoveredIdx ?? pinnedIdx;
  const activeCoord = activeIdx !== null ? coords[activeIdx] : null;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.left) / rect.width) * svgWidth;
    let closest = 0;
    let minDist = Infinity;
    coords.forEach((c, idx) => {
      const dist = Math.abs(c.x - relX);
      if (dist < minDist) {
        minDist = dist;
        closest = idx;
      }
    });
    setHoveredIdx(closest);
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
            <span>{quarterLabel} Sales Velocity Index (0–100)</span>
          </span>
        </div>
        <span>
          {activeCoord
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
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          width="100%"
          style={{ display: 'block', overflow: 'visible', cursor: 'crosshair' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredIdx(null)}
          onClick={() => {
            if (hoveredIdx !== null) {
              setPinnedIdx((prev) => (prev === hoveredIdx ? null : hoveredIdx));
            }
          }}
        >
          <defs>
            <linearGradient id="salesAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8b2df5" stopOpacity="0.14" />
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

          {coords.map((c, idx) => (
            <g key={c.point.id}>
              <line
                x1={c.x}
                y1={padTop}
                x2={c.x}
                y2={padTop + plotHeight}
                stroke="#c7ccd5"
                strokeWidth={idx === 0 || idx === coords.length - 1 ? 1.2 : 0.85}
              />
              <text
                x={c.x}
                y={padTop + plotHeight + 18}
                textAnchor="middle"
                fontSize="10"
                fontWeight={activeIdx === idx ? '700' : '600'}
                fill={activeIdx === idx ? '#8b2df5' : '#1f2937'}
              >
                {c.point.label}
              </text>
            </g>
          ))}

          <path d={areaPath} fill="url(#salesAreaGrad)" />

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
            d={pathData}
            fill="none"
            stroke="#8b2df5"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {coords.map((c, idx) => {
            const isActive = activeIdx === idx;
            return (
              <circle
                key={c.point.id}
                cx={c.x}
                cy={c.y}
                r={isActive ? 6 : 3.6}
                fill={isActive ? '#8b2df5' : '#98b9e8'}
                stroke={isActive ? '#ffffff' : '#6c97d8'}
                strokeWidth={isActive ? 2.2 : 0.8}
                style={{ transition: 'r 0.14s ease, fill 0.14s ease' }}
              />
            );
          })}
        </svg>
      </div>
    </section>
  );
};
