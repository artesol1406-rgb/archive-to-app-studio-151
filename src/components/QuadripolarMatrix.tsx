import React from 'react';
import { QUADRIPOLAR_META } from '../engine/fractalMath';
import { ProjectedSceneNode, QuadripolarStateId } from '../types/fractal';

interface QuadripolarMatrixProps {
  scenes: ProjectedSceneNode[];
  selectedScene: ProjectedSceneNode | null;
  anchorName: string | null;
  onSelectScene: (index: number) => void;
}

const QUADRANTS: QuadripolarStateId[] = [
  'atractor_dominante',
  'pozo_silencioso',
  'agente_en_accion',
  'transformado_impactado',
];

export const QuadripolarMatrix: React.FC<QuadripolarMatrixProps> = ({
  scenes,
  selectedScene,
  anchorName,
  onSelectScene,
}) => {
  const anchorScenes = scenes.filter((s) => s.anchorPresent);
  const pool = anchorScenes.length > 0 ? anchorScenes : scenes;

  return (
    <div className="p-4 rounded-xl bg-[#0d111a] border border-[#1d2333] space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Matriz Cuadripolar del Ancla{anchorName ? ` · ${anchorName}` : ''}
          </h3>
          <p className="text-xs text-slate-400">
            Carga Energética (Activa / Receptiva) × Dinámica del Campo (Estática Mente / Dinámica Cuerpo)
          </p>
        </div>
        <span className="text-xs text-slate-400 font-mono tabular-nums">
          {pool.length} escenas proyectadas
        </span>
      </div>

      {/* Ejes superiores */}
      <div className="grid grid-cols-2 gap-3 text-center text-[11px] font-medium text-slate-400 pb-0.5">
        <div>Carga Activa (+)</div>
        <div>Carga Receptiva (-)</div>
      </div>

      {/* Rejilla 2x2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {QUADRANTS.map((qId) => {
          const meta = QUADRIPOLAR_META[qId];
          const matching = pool.filter((s) => s.quadripolarState === qId);
          const isCurrent = selectedScene?.quadripolarState === qId;

          return (
            <div
              key={qId}
              className={`p-3.5 rounded-lg border transition-colors flex flex-col justify-between gap-2.5 ${
                isCurrent
                  ? 'bg-[#131926] border-slate-400/60'
                  : 'bg-[#090b10]/70 border-[#1c2233]'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-100" style={{ color: meta.color }}>
                    {meta.title}
                  </span>
                  <span className="text-[11px] font-mono tabular-nums text-slate-400">
                    {matching.length} esc
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 font-mono">{meta.axesLabel}</div>
                <p className="text-xs text-slate-300 leading-relaxed">{meta.shortDesc}</p>
              </div>

              {matching.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#1a2030]">
                  {matching.map((m) => {
                    const active = selectedScene?.index === m.index;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onSelectScene(m.index)}
                        className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors ${
                          active
                            ? 'bg-indigo-600 text-white font-semibold'
                            : 'bg-[#141a26] hover:bg-[#1e2638] text-slate-300'
                        }`}
                      >
                        E{m.index + 1}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="text-[11px] text-slate-500 pt-1 border-t border-[#1a2030]">
                  Sin escenas en este cuadrante
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
