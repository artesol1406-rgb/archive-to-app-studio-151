import React, { useMemo, useRef, useState } from 'react';
import { splitIntoProportionalChunks } from '../engine/chunking';
import {
  buildCharacterCensus,
  computeCausalDiagnostics,
  PLANES,
  projectScenesForAnchor,
  QUADRIPOLAR_META,
  STATIONS,
} from '../engine/fractalMath';
import { SAMPLE_MANUSCRIPTS, SampleManuscript } from '../data/samples';
import {
  ChatMessage,
  ObservationTensor,
  OrthogonalComplementNode,
  RawSceneNode,
  TelosType,
} from '../types/fractal';
import { FractalMandala } from '../components/FractalMandala';
import { PulseChart } from '../components/PulseChart';
import { QuadripolarMatrix } from '../components/QuadripolarMatrix';
import { SceneInspectorPanel } from '../components/SceneInspectorPanel';
import { PhenomenaRadarPanel } from '../components/PhenomenaRadarPanel';
import { SocraticChatPanel } from '../components/SocraticChatPanel';
import {
  ArrowRight,
  Compass,
  Download,
  FileUp,
  Filter,
  Loader2,
  RotateCcw,
  Sparkles,
  UserCheck,
} from 'lucide-react';

type AppStage = 'lobby' | 'anchor_select' | 'mandala';
type InspectorTab = 'scenes' | 'phenomena' | 'chat';

export default function App() {
  // Flujo principal
  const [stage, setStage] = useState<AppStage>('lobby');

  // Ingesta y Tensor de Observación
  const [manuscriptText, setManuscriptText] = useState<string>(SAMPLE_MANUSCRIPTS[0]!.text);
  const [tensor, setTensor] = useState<ObservationTensor>({
    telos: 'Mostrar',
    genre: SAMPLE_MANUSCRIPTS[0]!.genre,
    audienceThreshold: 'media',
    icebergRatio: 0.5,
    declaredIntent: SAMPLE_MANUSCRIPTS[0]!.suggestedIntent,
    isCompleteWork: true,
  });
  const [showCalibration, setShowCalibration] = useState<boolean>(false);
  const [fileLoading, setFileLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Escaneo por Chunks
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<{ current: number; total: number }>({
    current: 0,
    total: 0,
  });
  const [scanError, setScanError] = useState<string | null>(null);
  const [rawScenes, setRawScenes] = useState<RawSceneNode[]>([]);

  // Ancla Canónica y Proyección Relativista P_ancla
  const [selectedAnchor, setSelectedAnchor] = useState<string | null>(null);
  const [customAnchorInput, setCustomAnchorInput] = useState<string>('');
  const [anchorThreadOnly, setAnchorThreadOnly] = useState<boolean>(false);
  const [showComplementNodes, setShowComplementNodes] = useState<boolean>(true);

  // Navegación del Mándala y Panel Derecho
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number | null>(0);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('scenes');
  const [selectedComplementNode, setSelectedComplementNode] =
    useState<OrthogonalComplementNode | null>(null);

  // Chat Socrático
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatSending, setIsChatSending] = useState<boolean>(false);

  // Derivados deterministas (re-proyectados instantáneamente al cambiar de Ancla)
  const characterCensus = useMemo(() => buildCharacterCensus(rawScenes), [rawScenes]);

  const projectedScenes = useMemo(
    () => projectScenesForAnchor(rawScenes, selectedAnchor),
    [rawScenes, selectedAnchor]
  );

  const diagnostics = useMemo(
    () => computeCausalDiagnostics(projectedScenes, tensor, selectedAnchor),
    [projectedScenes, tensor, selectedAnchor]
  );

  const activeScene =
    selectedSceneIndex !== null && projectedScenes[selectedSceneIndex]
      ? projectedScenes[selectedSceneIndex]
      : projectedScenes[0] || null;

  const wordCount = manuscriptText.trim() ? manuscriptText.trim().split(/\s+/).length : 0;

  // Cargar texto de demostración
  const handleLoadSample = (sample: SampleManuscript) => {
    setManuscriptText(sample.text);
    setTensor((prev) => ({
      ...prev,
      genre: sample.genre,
      declaredIntent: sample.suggestedIntent,
    }));
    setScanError(null);
  };

  // Subir archivo TXT / MD / PDF
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    setFileLoading(true);

    try {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (ext === 'pdf' || file.type === 'application/pdf') {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]!);
        }
        const base64Data = btoa(binary);

        const res = await fetch('/api/extract-pdf', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ base64Data, fileName: file.name }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Error extrayendo texto del PDF.');
        }
        setManuscriptText(data.text || '');
      } else {
        const text = await file.text();
        setManuscriptText(text);
      }
    } catch (err: any) {
      setScanError(err.message || 'No se pudo leer el archivo seleccionado.');
    } finally {
      setFileLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Ignición progresiva por chunks
  const handleStartAnalysis = async () => {
    if (manuscriptText.trim().length < 30) {
      setScanError('Ingresa al menos 30 caracteres de texto narrativo o escaleta.');
      return;
    }

    setScanError(null);
    setIsScanning(true);
    setRawScenes([]);
    setSelectedAnchor(null);
    setChatMessages([]);
    setSelectedSceneIndex(0);

    const chunks = splitIntoProportionalChunks(manuscriptText);
    setScanProgress({ current: 0, total: chunks.length });

    const accumulated: RawSceneNode[] = [];
    const knownChars = new Set<string>();

    try {
      for (let i = 0; i < chunks.length; i++) {
        const res = await fetch('/api/analyze-chunk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chunkText: chunks[i],
            chunkIndex: i,
            totalChunks: chunks.length,
            totalCharacters: manuscriptText.trim().length,
            chunkCharacters: chunks[i]?.length ?? 0,
            startSceneIndex: accumulated.length,
            knownCharacters: Array.from(knownChars),
            previousScenes: accumulated.map((scene) => ({
              index: scene.index, title: scene.title, c: scene.c,
              summary: scene.summary.slice(0, 240), excerpt: scene.excerpt.slice(0, 240),
              causes: scene.causes, effects: scene.effects,
              dipoles: scene.dipoles ?? [], rhythm: scene.rhythm,
            })),
            tensor,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || `Error procesando el fragmento ${i + 1}.`);
        }

        const newScenes: RawSceneNode[] = data.scenes || [];
        newScenes.forEach((sc) => {
          accumulated.push(sc);
          sc.characterStates.forEach((cs) => {
            if (cs.present && cs.characterName) knownChars.add(cs.characterName.trim());
          });
        });

        // Actualizar estado progresivo para encender el mándala en tiempo real
        setRawScenes([...accumulated]);
        setScanProgress({ current: i + 1, total: chunks.length });
      }

      if (accumulated.length === 0) {
        throw new Error('No se pudieron extraer escenas del texto proporcionado.');
      }

      setStage('anchor_select');
    } catch (err: any) {
      setScanError(err.message || 'Error durante el análisis por fragmentos.');
    } finally {
      setIsScanning(false);
    }
  };

  // Seleccionar ancla y abrir el espacio mándala
  const handleConfirmAnchor = (name: string) => {
    const clean = name.trim();
    setSelectedAnchor(clean || null);
    setSelectedSceneIndex(0);
    setInspectorTab('scenes');
    setStage('mandala');
  };

  // Enviar mensaje al Chat Socrático
  const handleSendChatMessage = async (
    text: string,
    complementNode: OrthogonalComplementNode | null = null
  ) => {
    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    setIsChatSending(true);

    try {
      const res = await fetch('/api/socratic-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
          anchorName: selectedAnchor,
          tensor,
          scenesSummary: projectedScenes.map((sc) => ({
            index: sc.index + 1,
            title: sc.title,
            station: STATIONS[sc.s]?.name,
            plane: PLANES[sc.c]?.short,
            quadripolar: QUADRIPOLAR_META[sc.quadripolarState].title,
            polarity: sc.projectedPolarity,
            tension: Number(sc.tension.toFixed(2)),
            anchorPresent: sc.anchorPresent,
            dipoles: sc.dipoles,
            rhythm: sc.rhythm,
            planeResolutions: sc.planeResolutions,
            interactingCharacters: sc.interactingCharacters,
          })),
          diagnosticsSummary: {
            butterflies: diagnostics.butterflies.length,
            foreshadowings: diagnostics.foreshadowings.length,
            retrocausalities: diagnostics.retrocausalities.length,
            twists: diagnostics.twists,
            plotHoles: diagnostics.plotHoles,
            declaredVsManifested: diagnostics.declaredVsManifested,
          },
          orthogonalNodes: diagnostics.complementNodes.slice(0, 6),
          selectedComplementNode: complementNode,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error obteniendo respuesta del espejo socrático.');
      }

      const aiMsg: ChatMessage = {
        id: `msg-a-${Date.now()}`,
        role: 'assistant',
        content: data.reply,
        timestamp: Date.now(),
      };
      setChatMessages([...nextHistory, aiMsg]);
    } catch (err: any) {
      const errMsg: ChatMessage = {
        id: `msg-e-${Date.now()}`,
        role: 'assistant',
        content: `No se pudo completar la consulta ontológica: ${err.message || 'error de red'}.`,
        timestamp: Date.now(),
      };
      setChatMessages([...nextHistory, errMsg]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Al hacer clic en un nodo apagado del mándala V^\perp
  const handleSelectMandalaComplement = (node: OrthogonalComplementNode) => {
    setSelectedComplementNode(node);
    setInspectorTab('chat');
    handleSendChatMessage(
      `He seleccionado el nodo apagado ${node.stationName} × ${node.planeName} en el complemento ortogonal V⊥ (energía potencial ${(
        node.potentialEnergy * 100
      ).toFixed(0)}%). ¿Qué bifurcación inédita podría emerger desde aquí bajo el ancla ${
        selectedAnchor || 'actual'
      }?`,
      node
    );
  };

  // Exportar informe Markdown completo
  const handleExportReport = () => {
    let md = `# Informe de Flujo Narrativo Fractal\n`;
    md += `Ancla de Proyección: ${selectedAnchor || 'Marco General'} · Género: ${tensor.genre} · Telos: ${tensor.telos}\n\n`;
    md += `## Intención Declarada vs. Flujo Manifestado\n`;
    md += `- **Intención**: ${diagnostics.declaredVsManifested.declared}\n`;
    md += `- **Flujo Manifestado**: ${diagnostics.declaredVsManifested.manifested}\n`;
    md += `- **Complementariedad Γ(u,v)**: ${diagnostics.gammaArc.toFixed(2)}\n\n`;
    md += `## Escenas Proyectadas (${projectedScenes.length})\n`;
    projectedScenes.forEach((sc) => {
      md += `### E${sc.index + 1}: ${sc.title}\n`;
      md += `- Coordenadas: s=${sc.s} (${STATIONS[sc.s]?.name}), c=${sc.c} (${PLANES[sc.c]?.short}), a=${sc.a}, q=${sc.q.toFixed(2)}, T=${sc.tension.toFixed(2)}, D=${sc.dimensionD}D\n`;
      md += `- Estado Cuadripolar: ${sc.quadripolarLabel} — ${sc.quadripolarJustification}\n\n`;
      if (sc.rhythm) md += `- Ritmo: ${sc.rhythm.phase} — ${sc.rhythm.explanation}\n`;
      sc.interactingCharacters.forEach((character) => {
        md += `- ${character.name} frente al ancla: ${character.quadripolarState ? QUADRIPOLAR_META[character.quadripolarState].axesLabel : 'Sin proyección documentada'} — ${character.roleNote}\n`;
      });
      sc.dipoles?.forEach((dipole) => {
        md += `- Dipolo (${dipole.mode}, profundidad ${dipole.depth}): ${dipole.emitter} → ${dipole.receiver}; ${dipole.mode === 'contencion' ? `${dipole.receiver} ⊃ ${dipole.emitter}` : `${dipole.emitter} ↔ ${dipole.receiver}`} — ${dipole.explanation} — «${dipole.evidence}»\n`;
      });
      sc.planeResolutions?.filter((link) => !link.anchorName || link.anchorName === selectedAnchor).forEach((link) => {
        md += `- Hipótesis de ${link.kind}: E${link.fromSceneIndex + 1} (${PLANES[link.sourcePlane]?.short}) → E${sc.index + 1} (${PLANES[sc.c]?.short}) — ${link.explanation} — «${link.evidence}»\n`;
      });
    });
    if (diagnostics.plotHoles.length > 0) {
      md += `## Alertas y Huecos Causales\n`;
      diagnostics.plotHoles.forEach((ph) => {
        md += `- **${ph.type}**: ${ph.title} — ${ph.description}\n`;
      });
    }

    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flujo-fractal-${(selectedAnchor || 'obra').toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#090b10] text-[#e4e7ef] flex flex-col">
      {/* Contrato de Cabecera de 3 Zonas */}
      <header className="border-b border-[#1a2030] bg-[#090b10]/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zona 1: Marca en 1 línea */}
          <button
            type="button"
            onClick={() => setStage('lobby')}
            className="text-base font-semibold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-indigo-300 transition-colors"
          >
            Analizador Fractal
          </button>

          {/* Zona 2: Enlaces de navegación concisos */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
            <button
              type="button"
              onClick={() => setStage('lobby')}
              className={`whitespace-nowrap shrink-0 transition-colors ${
                stage === 'lobby' ? 'text-white underline underline-offset-8 decoration-indigo-500' : 'hover:text-slate-200'
              }`}
            >
              Ingesta
            </button>
            <button
              type="button"
              disabled={rawScenes.length === 0}
              onClick={() => setStage('anchor_select')}
              className={`whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 ${
                stage === 'anchor_select' ? 'text-white underline underline-offset-8 decoration-indigo-500' : 'hover:text-slate-200'
              }`}
            >
              Ancla
            </button>
            <button
              type="button"
              disabled={rawScenes.length === 0}
              onClick={() => setStage('mandala')}
              className={`whitespace-nowrap shrink-0 transition-colors disabled:opacity-40 ${
                stage === 'mandala' ? 'text-white underline underline-offset-8 decoration-indigo-500' : 'hover:text-slate-200'
              }`}
            >
              Mándala
            </button>
          </nav>

          {/* Zona 3: 1 Acción principal */}
          <div className="flex items-center shrink-0">
            {stage === 'mandala' ? (
              <button
                type="button"
                onClick={handleExportReport}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Exportar Informe</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (stage === 'anchor_select' && characterCensus[0]) {
                    handleConfirmAnchor(characterCensus[0].name);
                  } else {
                    handleStartAnalysis();
                  }
                }}
                disabled={isScanning || !manuscriptText.trim()}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Escaneando...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{stage === 'anchor_select' ? 'Abrir Mándala' : 'Analizar Texto'}</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* FASE 1: LOBBY DE INGESTA + MÁNDALA EN REPOSO / IGNICIÓN */}
      {stage === 'lobby' && (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Mitad Izquierda: Área de Ingesta Despejada */}
            <section className="lg:col-span-6 space-y-5">
              <div className="space-y-2">
                <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight font-serif text-balance">
                  Proyecta la geometría oculta de tu relato
                </h1>
                <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
                  Pega tu manuscrito o sube un archivo TXT/PDF. El motor procesa las escenas por fragmentos, enciende únicamente los nodos convocados desde el vacío y permite alternar el punto de vista del ancla en tiempo real.
                </p>
              </div>

              {/* Botones rápidos de demostración */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-slate-400">
                  Textos de demostración para probar polaridades y causalidad:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SAMPLE_MANUSCRIPTS.map((s) => {
                    const isSelected = manuscriptText === s.text;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleLoadSample(s)}
                        className={`text-left p-3 rounded-lg border transition-colors ${
                          isSelected
                            ? 'bg-[#151c2c] border-indigo-500/60 text-white'
                            : 'bg-[#0d111a] border-[#1d2333] hover:border-[#2e3852] text-slate-300'
                        }`}
                      >
                        <div className="text-xs font-semibold truncate">{s.title}</div>
                        <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                          {s.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Caja de Texto y Carga de Archivo */}
              <div className="p-4 rounded-xl bg-[#0d111a] border border-[#1d2333] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-300">
                    Manuscrito, escaleta o fragmento narrativo
                  </span>
                  <div className="flex items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".txt,.md,.pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="manuscript-file-input"
                    />
                    <label
                      htmlFor="manuscript-file-input"
                      className="cursor-pointer px-3 py-1.5 rounded-lg bg-[#141a26] hover:bg-[#1e2638] border border-[#252e45] text-slate-200 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                    >
                      {fileLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <FileUp className="w-3.5 h-3.5" />
                      )}
                      <span>{fileLoading ? 'Extrayendo...' : 'Cargar PDF / TXT'}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setManuscriptText('')}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-[#141a26] transition-colors"
                      title="Limpiar texto"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <textarea
                  rows={11}
                  value={manuscriptText}
                  onChange={(e) => setManuscriptText(e.target.value)}
                  placeholder="Pega aquí tu historia, escenas o borrador..."
                  className="w-full bg-[#090b10] border border-[#1d2333] rounded-lg p-3.5 text-sm font-serif text-slate-200 leading-relaxed focus:outline-none focus:border-indigo-500 resize-y"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="font-mono tabular-nums">
                    {wordCount} palabras · {manuscriptText.length} caracteres
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowCalibration(!showCalibration)}
                    className="text-indigo-400 hover:text-indigo-300 font-medium"
                  >
                    {showCalibration
                      ? 'Ocultar calibración del tensor'
                      : 'Calibrar Tensor de Observación (Telos / Intención)'}
                  </button>
                </div>

                {showCalibration && (
                  <div className="pt-3 border-t border-[#1a2030] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1">Telos del Autor</label>
                      <select
                        value={tensor.telos}
                        onChange={(e) =>
                          setTensor((t) => ({ ...t, telos: e.target.value as TelosType }))
                        }
                        className="w-full bg-[#090b10] border border-[#232b40] rounded-lg px-3 py-2 text-slate-200"
                      >
                        <option value="Mostrar">Mostrar (Epifanía / Asimetría)</option>
                        <option value="Generar">Generar (Catarsis Emocional)</option>
                        <option value="Explicar">Explicar (Simetría Causal)</option>
                        <option value="Describir">Describir (Inmersión Sensible)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Género / Leyes Dramáticas</label>
                      <input
                        type="text"
                        value={tensor.genre}
                        onChange={(e) => setTensor((t) => ({ ...t, genre: e.target.value }))}
                        className="w-full bg-[#090b10] border border-[#232b40] rounded-lg px-3 py-2 text-slate-200"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-slate-400 mb-1">
                        Intención declarada (se contrastará frente al flujo manifestado)
                      </label>
                      <input
                        type="text"
                        value={tensor.declaredIntent}
                        onChange={(e) =>
                          setTensor((t) => ({ ...t, declaredIntent: e.target.value }))
                        }
                        placeholder="Ej. Mostrar una traición silenciosa que se revela legítima al cambiar el punto de vista..."
                        className="w-full bg-[#090b10] border border-[#232b40] rounded-lg px-3 py-2 text-slate-200"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Barra de Progreso del Escaneo por Chunks */}
              {isScanning && (
                <div className="p-4 rounded-xl bg-[#0d111a] border border-indigo-500/30 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-indigo-300 flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>
                        Procesando fragmento {scanProgress.current + 1} de {scanProgress.total}...
                      </span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-400">
                      {rawScenes.length} escenas · {characterCensus.length} personajes descubiertos
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#182032] overflow-hidden">
                    <div
                      className="h-full bg-indigo-500 transition-all duration-300"
                      style={{
                        width: `${
                          scanProgress.total > 0
                            ? Math.max(8, (scanProgress.current / scanProgress.total) * 100)
                            : 15
                        }%`,
                      }}
                    />
                  </div>
                  {characterCensus.length > 0 && (
                    <div className="text-[11px] text-slate-400">
                      Portadores detectados: {characterCensus.map((c) => c.name).join(' · ')}
                    </div>
                  )}
                </div>
              )}

              {scanError && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  {scanError}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleStartAnalysis}
                  disabled={isScanning || !manuscriptText.trim()}
                  className="px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  {isScanning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Analizando Fragmentos...</span>
                    </>
                  ) : (
                    <>
                      <span>Analizar e Iluminar Mándala</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* Mitad Derecha: Mándala en Vacío Cuántico que se ilumina progresivamente */}
            <aside className="lg:col-span-6 p-5 rounded-xl bg-[#0d111a]/70 border border-[#1d2333] space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">
                  Mándala Fractal ({rawScenes.length === 0 ? 'Reposo Espectral' : 'Ignición Activa'})
                </span>
                <span className="font-mono tabular-nums text-slate-400">
                  12 Estaciones × 7 Planos
                </span>
              </div>
              <FractalMandala
                scenes={projectedScenes}
                diagnostics={diagnostics}
                selectedSceneIndex={selectedSceneIndex}
                onSelectScene={(idx) => setSelectedSceneIndex(idx)}
                anchorName={selectedAnchor}
                anchorThreadOnly={false}
                showComplementNodes={false}
                onSelectComplementNode={() => {}}
                isScanning={isScanning}
              />
            </aside>
          </div>
        </main>
      )}

      {/* FASE 2: SELECCIÓN DEL ANCLA CANÓNICA */}
      {stage === 'anchor_select' && (
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-12 space-y-8">
          <div className="space-y-2">
            <div className="text-xs font-mono text-indigo-400">
              {rawScenes.length} escenas extraídas · {characterCensus.length} portadores identificados
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight font-serif text-balance">
              ¿Desde los ojos de quién quieres proyectar la historia?
            </h1>
            <p className="text-sm text-slate-400 leading-relaxed">
              El ancla fija el marco de referencia P_ancla. Todas las polaridades (+1 soporte / -1 confrontación) y la Matriz Cuadripolar se calculan en relación con quien elijas. Podrás alternar de ancla en cualquier momento dentro del mándala.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {characterCensus.map((ch, idx) => (
              <button
                key={ch.name}
                type="button"
                onClick={() => handleConfirmAnchor(ch.name)}
                className="text-left p-4 rounded-xl bg-[#0d111a] border border-[#1d2333] hover:border-indigo-500/60 hover:bg-[#131928] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-semibold text-white flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-indigo-400" />
                      <span>{ch.name}</span>
                    </span>
                    <span className="text-xs font-mono tabular-nums text-slate-400">
                      {idx === 0 ? 'Protagonista probable' : `${ch.appearances} esc`}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-indigo-300">{ch.archetypeName}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Carga {ch.dominantCharge === 'activa' ? 'Activa (+)' : 'Receptiva (-)'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {ch.dominantDynamics === 'estatica' ? 'Estática (Mente)' : 'Dinámica (Cuerpo)'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed pt-1">{ch.roleSummary}</p>
                </div>

                <div className="pt-2 border-t border-[#1a2030] flex items-center justify-between text-xs text-indigo-400 font-medium">
                  <span>Proyectar mándala desde {ch.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </button>
            ))}
          </div>

          {/* Ancla Personalizada */}
          <div className="p-4 rounded-xl bg-[#0d111a] border border-[#1d2333] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <input
              type="text"
              value={customAnchorInput}
              onChange={(e) => setCustomAnchorInput(e.target.value)}
              placeholder="O ingresa otro personaje, entidad o idea como ancla personalizada..."
              className="flex-1 bg-[#090b10] border border-[#232b40] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="button"
              onClick={() => handleConfirmAnchor(customAnchorInput || characterCensus[0]?.name || 'Narrador')}
              className="px-4 py-2 rounded-lg bg-[#182032] hover:bg-[#232d45] text-slate-100 text-xs font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              Usar Ancla Personalizada
            </button>
          </div>
        </main>
      )}

      {/* FASE 3: ESPACIO DEL MÁNDALA FRACTAL + PROYECCIÓN RELATIVISTA */}
      {stage === 'mandala' && (
        <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-5 space-y-5">
          {/* Barra de Control del Marco de Referencia (Selector de Ancla en Tiempo Real) */}
          <section className="p-3.5 rounded-xl bg-[#0d111a] border border-[#1d2333] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-xs">
                <Compass className="w-4 h-4 text-indigo-400" />
                <label htmlFor="anchor-switcher" className="text-slate-400 font-medium">
                  Ancla Activa (P_ancla):
                </label>
                <select
                  id="anchor-switcher"
                  value={selectedAnchor || ''}
                  onChange={(e) => {
                    setSelectedAnchor(e.target.value || null);
                  }}
                  className="bg-[#090b10] border border-indigo-500/40 rounded-lg px-3 py-1.5 text-xs font-semibold text-white focus:outline-none focus:border-indigo-400"
                >
                  {characterCensus.map((ch) => (
                    <option key={ch.name} value={ch.name}>
                      {ch.name} ({ch.archetypeName})
                    </option>
                  ))}
                  {selectedAnchor && !characterCensus.some((c) => c.name === selectedAnchor) && (
                    <option value={selectedAnchor}>{selectedAnchor} (Personalizada)</option>
                  )}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setAnchorThreadOnly(!anchorThreadOnly)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                  anchorThreadOnly
                    ? 'bg-indigo-600 text-white'
                    : 'bg-[#141a26] hover:bg-[#1e2638] text-slate-300 border border-[#232b40]'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                <span>Hilo del Ancla</span>
              </button>

              <button
                type="button"
                onClick={() => setShowComplementNodes(!showComplementNodes)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  showComplementNodes
                    ? 'bg-sky-600/20 text-sky-300 border border-sky-500/40'
                    : 'bg-[#141a26] hover:bg-[#1e2638] text-slate-300 border border-[#232b40]'
                }`}
              >
                Nodos V⊥ {showComplementNodes ? 'Visibles' : 'Ocultos'}
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-400 font-mono tabular-nums">
              <span>Cobertura {(diagnostics.coverageRatio * 100).toFixed(0)}%</span>
              <span>Mariposas {diagnostics.butterflies.length}</span>
              <span className={diagnostics.plotHoles.length > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                Alertas {diagnostics.plotHoles.length}
              </span>
            </div>
          </section>

          {/* Dos Mitades en Diálogo */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Mitad Izquierda: Mándala + Pulso + Matriz Cuadripolar */}
            <div className="lg:col-span-6 space-y-5">
              <div className="p-4 rounded-xl bg-[#0d111a] border border-[#1d2333]">
                <FractalMandala
                  scenes={projectedScenes}
                  diagnostics={diagnostics}
                  selectedSceneIndex={selectedSceneIndex}
                  onSelectScene={(idx) => {
                    setSelectedSceneIndex(idx);
                    setInspectorTab('scenes');
                  }}
                  anchorName={selectedAnchor}
                  anchorThreadOnly={anchorThreadOnly}
                  showComplementNodes={showComplementNodes}
                  onSelectComplementNode={handleSelectMandalaComplement}
                />
              </div>

              <PulseChart
                scenes={projectedScenes}
                diagnostics={diagnostics}
                selectedSceneIndex={selectedSceneIndex}
                onSelectScene={(idx) => {
                  setSelectedSceneIndex(idx);
                  setInspectorTab('scenes');
                }}
                anchorThreadOnly={anchorThreadOnly}
              />

              <QuadripolarMatrix
                scenes={projectedScenes}
                selectedScene={activeScene}
                anchorName={selectedAnchor}
                onSelectScene={(idx) => {
                  setSelectedSceneIndex(idx);
                  setInspectorTab('scenes');
                }}
              />
            </div>

            {/* Mitad Derecha: Panel de Herramientas y Pestañas */}
            <div className="lg:col-span-6 rounded-xl bg-[#0d111a] border border-[#1d2333] p-4 sm:p-5 space-y-4">
              {/* Pestañas interactivas */}
              <div className="flex items-center gap-1 p-1 rounded-lg bg-[#090b10] border border-[#1a2030]">
                <button
                  type="button"
                  onClick={() => setInspectorTab('scenes')}
                  className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    inspectorTab === 'scenes'
                      ? 'bg-[#182032] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Ficha de Escenas
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('phenomena')}
                  className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    inspectorTab === 'phenomena'
                      ? 'bg-[#182032] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Fenómenos y Huecos ({diagnostics.plotHoles.length + diagnostics.butterflies.length + diagnostics.twists.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInspectorTab('chat')}
                  className={`flex-1 px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    inspectorTab === 'chat'
                      ? 'bg-[#182032] text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Asistente V⊥
                </button>
              </div>

              {inspectorTab === 'scenes' && (
                <SceneInspectorPanel
                  scenes={projectedScenes}
                  selectedSceneIndex={selectedSceneIndex}
                  onSelectScene={(idx) => setSelectedSceneIndex(idx)}
                  anchorName={selectedAnchor}
                  anchorThreadOnly={anchorThreadOnly}
                />
              )}

              {inspectorTab === 'phenomena' && (
                <PhenomenaRadarPanel
                  diagnostics={diagnostics}
                  onSelectScene={(idx) => {
                    setSelectedSceneIndex(idx);
                    setInspectorTab('scenes');
                  }}
                  onAskChatAboutItem={(promptText) => {
                    setInspectorTab('chat');
                    handleSendChatMessage(promptText, null);
                  }}
                />
              )}

              {inspectorTab === 'chat' && (
                <SocraticChatPanel
                  messages={chatMessages}
                  onSendMessage={handleSendChatMessage}
                  isSending={isChatSending}
                  anchorName={selectedAnchor}
                  tensor={tensor}
                  scenes={projectedScenes}
                  diagnostics={diagnostics}
                  selectedComplementNode={selectedComplementNode}
                  onSelectComplementNode={setSelectedComplementNode}
                  selectedScene={activeScene}
                />
              )}
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
