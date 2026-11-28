import React, { useState } from 'react';
import { computeFourProjection } from '../engine/fractalMath';
import {
  CausalDiagnostics,
  ChatMessage,
  ObservationTensor,
  OrthogonalComplementNode,
  ProjectedSceneNode,
} from '../types/fractal';
import { Compass, Loader2, Send, Sparkles } from 'lucide-react';

interface SocraticChatPanelProps {
  messages: ChatMessage[];
  onSendMessage: (
    text: string,
    selectedComplement?: OrthogonalComplementNode | null
  ) => Promise<void>;
  isSending: boolean;
  anchorName: string | null;
  tensor: ObservationTensor;
  scenes: ProjectedSceneNode[];
  diagnostics: CausalDiagnostics;
  selectedComplementNode: OrthogonalComplementNode | null;
  onSelectComplementNode: (node: OrthogonalComplementNode | null) => void;
  selectedScene: ProjectedSceneNode | null;
}

export const SocraticChatPanel: React.FC<SocraticChatPanelProps> = ({
  messages,
  onSendMessage,
  isSending,
  anchorName,
  scenes,
  diagnostics,
  selectedComplementNode,
  onSelectComplementNode,
  selectedScene,
}) => {
  const [input, setInput] = useState('');
  const [showFourProj, setShowFourProj] = useState(false);

  // Estado de la Cuatro-Proyección P -> F
  const [goalText, setGoalText] = useState('Una revelación final que invierta la lealtad sin destruir al protagonista');
  const [tF, setTF] = useState(0.95);
  const [deltaF, setDeltaF] = useState(0.85);
  const [densF, setDensF] = useState(0.9);
  const [iotaF, setIotaF] = useState(0.85);
  const [fourLoading, setFourLoading] = useState(false);
  const [fourNarrative, setFourNarrative] = useState<{
    e1Suggestion: string;
    e2Suggestion: string;
    e3Suggestion: string;
    e4Suggestion: string;
    harmonicSynthesis: string;
  } | null>(null);

  const fourProj = computeFourProjection([tF, deltaF, densF, iotaF]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isSending) return;
    const text = input.trim();
    setInput('');
    await onSendMessage(text, selectedComplementNode);
    onSelectComplementNode(null);
  };

  const handleRunFourProjection = async () => {
    setFourLoading(true);
    try {
      const res = await fetch('/api/four-projection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          desiredGoalText: goalText,
          anchorName,
          fourProjection: fourProj,
          currentSceneTitle: selectedScene?.title || scenes[scenes.length - 1]?.title,
          orthogonalNodes: diagnostics.complementNodes.slice(0, 5),
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFourNarrative(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFourLoading(false);
    }
  };

  const topVPerp = diagnostics.complementNodes.slice(0, 4);

  return (
    <div className="flex flex-col h-full space-y-4 text-xs">
      {/* Subespacio Ortogonal V^\perp y Cuatro-Proyección Toggle */}
      <div className="p-3.5 rounded-xl bg-[#090b10]/80 border border-[#1d2333] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-semibold text-slate-200">
              Complemento Ortogonal V⊥ (Nodos Apagados)
            </div>
            <div className="text-[11px] text-slate-400">
              Espacio de posibilidades no colapsadas aún en V_historia
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowFourProj(!showFourProj)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showFourProj
                ? 'bg-indigo-600 text-white'
                : 'bg-[#141a26] hover:bg-[#1e2638] text-indigo-300 border border-[#263048]'
            }`}
          >
            {showFourProj ? 'Ocultar Cuatro-Proyección' : 'Calcular Cuatro-Proyección (P→F)'}
          </button>
        </div>

        {/* Nodos V^\perp clickeables */}
        <div className="grid grid-cols-2 gap-1.5">
          {topVPerp.map((cn) => {
            const active =
              selectedComplementNode?.s === cn.s && selectedComplementNode?.c === cn.c;
            return (
              <button
                key={`${cn.s}-${cn.c}`}
                type="button"
                onClick={() => {
                  onSelectComplementNode(cn);
                  onSendMessage(
                    `¿Qué camino inédito podemos abrir desde el nodo apagado ${cn.stationName} × ${cn.planeName} (en V⊥) para evitar los tropos habituales bajo el ancla ${anchorName || 'actual'}?`,
                    cn
                  );
                }}
                disabled={isSending}
                className={`text-left p-2 rounded-lg border transition-colors ${
                  active
                    ? 'bg-sky-500/15 border-sky-400/50 text-sky-200'
                    : 'bg-[#0d111a] border-[#1b2131] hover:border-sky-500/40 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1 font-medium truncate">
                  <span className="truncate">s{cn.s}·{cn.stationName.split(' ')[0]} × {cn.planeName.split(' ')[0]}</span>
                  <span className="font-mono tabular-nums text-[10px] text-sky-400 shrink-0">
                    {(cn.potentialEnergy * 100).toFixed(0)}%
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Módulo Cuatro-Proyección P -> F */}
        {showFourProj && (
          <div className="pt-3 border-t border-[#1a2030] space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-indigo-300 flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>Inversión Polar P' = 1 - F + ε</span>
              </span>
              <span className="font-mono tabular-nums text-[11px] text-slate-400">
                P'=({fourProj.perturbedP.map((x) => x.toFixed(2)).join(', ')})
              </span>
            </div>

            <input
              type="text"
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              className="w-full bg-[#0d111a] border border-[#232b40] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              placeholder="Describe el horizonte o desenlace deseado F..."
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <label className="space-y-1">
                <span className="text-slate-400 flex justify-between font-mono tabular-nums">
                  <span>t_F (Progr.)</span>
                  <span>{tF.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={tF}
                  onChange={(e) => setTF(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 flex justify-between font-mono tabular-nums">
                  <span>Δ_F (Ruptura)</span>
                  <span>{deltaF.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={deltaF}
                  onChange={(e) => setDeltaF(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 flex justify-between font-mono tabular-nums">
                  <span>δ_F (Densidad)</span>
                  <span>{densF.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={densF}
                  onChange={(e) => setDensF(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400 flex justify-between font-mono tabular-nums">
                  <span>ι_F (Intensidad)</span>
                  <span>{iotaF.toFixed(2)}</span>
                </span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={iotaF}
                  onChange={(e) => setIotaF(Number(e.target.value))}
                  className="w-full accent-indigo-500"
                />
              </label>
            </div>

            {/* Pesos Gaussianos */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono tabular-nums text-[11px]">
              {fourProj.extremes.map((ex) => (
                <div key={ex.id} className="p-2 rounded bg-[#0d111a] border border-[#1a2030]">
                  <div className="text-slate-300 font-semibold">{ex.label}</div>
                  <div className="text-indigo-300 text-sm font-bold">{ex.weight}%</div>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleRunFourProjection}
                disabled={fourLoading}
                className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium inline-flex items-center gap-1.5 transition-colors"
              >
                {fourLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Calculando Abanico...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Proyectar 4 Modulaciones</span>
                  </>
                )}
              </button>
            </div>

            {fourNarrative && (
              <div className="space-y-2 pt-2 border-t border-[#1a2030] text-xs">
                <div className="p-2.5 rounded bg-indigo-500/10 border border-indigo-500/25 text-slate-200 leading-relaxed">
                  <strong className="text-indigo-300">Síntesis Armónica: </strong>
                  {fourNarrative.harmonicSynthesis}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="p-2.5 rounded bg-[#0d111a] border border-[#1a2030]">
                    <div className="font-semibold text-amber-300 mb-0.5">
                      e1 Activo ({fourProj.extremes[0]?.weight}%)
                    </div>
                    <p className="text-slate-300">{fourNarrative.e1Suggestion}</p>
                  </div>
                  <div className="p-2.5 rounded bg-[#0d111a] border border-[#1a2030]">
                    <div className="font-semibold text-indigo-300 mb-0.5">
                      e2 Receptivo ({fourProj.extremes[1]?.weight}%)
                    </div>
                    <p className="text-slate-300">{fourNarrative.e2Suggestion}</p>
                  </div>
                  <div className="p-2.5 rounded bg-[#0d111a] border border-[#1a2030]">
                    <div className="font-semibold text-emerald-300 mb-0.5">
                      e3 Dinámico ({fourProj.extremes[2]?.weight}%)
                    </div>
                    <p className="text-slate-300">{fourNarrative.e3Suggestion}</p>
                  </div>
                  <div className="p-2.5 rounded bg-[#0d111a] border border-[#1a2030]">
                    <div className="font-semibold text-sky-300 mb-0.5">
                      e4 Estático ({fourProj.extremes[3]?.weight}%)
                    </div>
                    <p className="text-slate-300">{fourNarrative.e4Suggestion}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Historial de Diálogo Socrático */}
      <div className="flex-1 min-h-[260px] max-h-[420px] overflow-y-auto space-y-3 p-3.5 rounded-xl bg-[#090b10]/80 border border-[#1d2333]">
        {messages.length === 0 ? (
          <div className="space-y-3 text-slate-400">
            <p className="leading-relaxed">
              El Espejo Socrático conoce el estado actual del mándala, las tensiones T(n) bajo el ancla{' '}
              <strong className="text-slate-200">{anchorName || 'actual'}</strong> y los nodos apagados en{' '}
              <strong className="text-sky-300">V⊥</strong>. No emite juicios de valor; formula preguntas espejo y calcula caminos no triviales bajo demanda.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                '¿Qué contradicción revela la matriz actual entre mi intención y el flujo real?',
                '¿Qué camino inédito podemos abrir desde V⊥ esquivando los tropos habituales?',
                '¿Cómo cambia la coherencia si invertimos el ancla en la escena clave?',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onSendMessage(q, null)}
                  disabled={isSending}
                  className="text-left px-3 py-1.5 rounded-lg bg-[#111622] hover:bg-[#192133] border border-[#222b42] text-slate-300 text-[11px] transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`p-3 rounded-lg border leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#151c2c] border-[#293552] text-slate-100 ml-6'
                  : 'bg-[#0d111a] border-[#1c2336] text-slate-200 mr-4'
              }`}
            >
              <div className="text-[10px] font-mono text-slate-400 mb-1">
                {m.role === 'user' ? 'Autor' : `Espejo Fractal · ${anchorName || 'Base'}`}
              </div>
              {m.content}
            </div>
          ))
        )}

        {isSending && (
          <div className="flex items-center gap-2 text-slate-400 p-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            <span>Proyectando respuesta sobre V⊥...</span>
          </div>
        )}
      </div>

      {/* Formulario de entrada */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Pregunta al Espejo Socrático o consulta V⊥..."
          className="flex-1 bg-[#090b10] border border-[#232b40] rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium inline-flex items-center gap-1.5 transition-colors shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Enviar</span>
        </button>
      </form>
    </div>
  );
};
