// @ts-nocheck -- ported verbatim from the original project, which compiled without strict index checks.
import React from 'react';
import { CausalDiagnostics, ProjectedSceneNode } from '../types/fractal';
import { STATIONS } from '../engine/fractalMath';

interface PulseChartProps {
  scenes: ProjectedSceneNode[];
  diagnostics: CausalDiagnostics | null;
  selectedSceneIndex: number | null;
  onSelectScene: (index: number) => void;
  anchorThreadOnly: boolean;
}

export const PulseChart: React.FC<PulseChartProps> = ({
  scenes,
  diagnostics,
  selectedSceneIndex,
  onSelectScene,
  anchorThreadOnly,
}) => {
  if (!scenes || scenes.length === 0) {
    return null;
  }

  const width = 760;
  const height = 210;
  const padX = 42;
  const padY = 26;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const pts = scenes.map((sc, i) => {
    const x = scenes.length === 1 ? width / 2 : padX + (i / (scenes.length - 1)) * innerW;
    const y = padY + innerH - sc.tension * innerH;
    return { x, y, sc, i };
  });

  let lineD = '';
  if (pts.length === 1) {
    lineD = `M ${pts[0].x} ${pts[0].y}`;
  } else {
    lineD = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const cx1 = a.x + (b.x - a.x) * 0.45;
      const cx2 = a.x + (b.x - a.x) * 0.55;
      lineD += ` C ${cx1} ${a.y}, ${cx2} ${b.y}, ${b.x} ${b.y}`;
    }
  }

  const areaD =
    pts.length > 1
      ? `${lineD} L ${pts[pts.length - 1].x} ${height - padY} L ${pts[0].x} ${height - padY} Z`
      : '';

  return (
    <div className="p-4 rounded-xl bg-[#0d111a] border border-[#1d2333] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Pulso Dramático T(n) = 0.65δ + 0.35ι
          </h3>
          <p className="text-xs text-slate-400">
            Curva de tensión con arcos de Efecto Mariposa (dorado) y Foreshadowing (índigo)
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-400 font-mono tabular-nums">
          <span>Γ(u,v) = {diagnostics ? diagnostics.gammaArc.toFixed(2) : '0.00'}</span>
          <span>Escenas = {scenes.length}</span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[460px] h-auto overflow-visible">
          <defs>
            <linearGradient id="pulseFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Líneas guía horizontales */}
          {[1.0, 0.85, 0.5, 0.45, 0.0].map((val) => {
            const y = padY + innerH - val * innerH;
            const isThreshold = val === 0.85 || val === 0.45;
            return (
              <g key={val}>
                <line
                  x1={padX}
                  y1={y}
                  x2={width - padX}
                  y2={y}
                  stroke={isThreshold ? '#334155' : '#1b2130'}
                  strokeDasharray={isThreshold ? '3 3' : undefined}
                  strokeWidth="0.9"
                />
                {(val === 1.0 || val === 0.5 || val === 0.0) && (
                  <text
                    x={padX - 8}
                    y={y + 3}
                    textAnchor="end"
                    fill="#64748b"
                    fontSize="9.5"
                    className="font-mono tabular-nums"
                  >
                    {val.toFixed(1)}
                  </text>
                )}
              </g>
            );
          })}

          {areaD && <path d={areaD} fill="url(#pulseFill)" />}

          {/* Arcos de Foreshadowing */}
          {(diagnostics?.foreshadowings || []).slice(0, 4).map((f, idx) => {
            const a = pts[f.fromIndex];
            const b = pts[f.toIndex];
            if (!a || !b) return null;
            const midX = (a.x + b.x) / 2;
            const arcY = Math.min(a.y, b.y) - 24;
            return (
              <path
                key={`fore-${idx}`}
                d={`M ${a.x} ${a.y} Q ${midX} ${arcY} ${b.x} ${b.y}`}
                fill="none"
                stroke="#6366f1"
                strokeOpacity="0.38"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
            );
          })}

          {/* Arcos dorados de Efecto Mariposa */}
          {(diagnostics?.butterflies || []).map((bf, idx) => {
            const a = pts[bf.fromIndex];
            const b = pts[bf.toIndex];
            if (!a || !b) return null;
            const midX = (a.x + b.x) / 2;
            const arcY = Math.max(12, Math.min(a.y, b.y) - 38);
            return (
              <g key={`bf-arc-${idx}`}>
                <path
                  d={`M ${a.x} ${a.y} Q ${midX} ${arcY} ${b.x} ${b.y}`}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="1.8"
                  strokeDasharray="5 3"
                />
                <text
                  x={midX}
                  y={arcY + 10}
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="9"
                  className="font-mono tabular-nums"
                >
                  Mariposa +{bf.magnitude.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Curva principal */}
          <path d={lineD} fill="none" stroke="#818cf8" strokeWidth="2.4" strokeLinecap="round" />

          {/* Nodos de escena */}
          {pts.map((pt) => {
            const isSel = selectedSceneIndex === pt.i;
            const dimmed = anchorThreadOnly && !pt.sc.anchorPresent;
            const isDynamic = pt.sc.inertiaClass === 'Dinámico';
            return (
              <g
                key={pt.i}
                className="cursor-pointer"
                style={{ opacity: dimmed ? 0.25 : 1 }}
                onClick={() => onSelectScene(pt.i)}
              >
                <circle cx={pt.x} cy={pt.y} r="14" fill="transparent" />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSel ? 6 : 4.2}
                  fill={isDynamic ? '#f43f5e' : '#38bdf8'}
                  stroke={isSel ? '#ffffff' : '#090b10'}
                  strokeWidth={isSel ? 2 : 1.5}
                />
                <text
                  x={pt.x}
                  y={height - padY + 14}
                  textAnchor="middle"
                  fill={isSel ? '#f8fafc' : '#64748b'}
                  fontSize="9"
                  className="font-mono tabular-nums"
                >
                  E{pt.i + 1}·s{STATIONS[pt.sc.s]?.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
