import { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Palette, X } from 'lucide-react';
import { Navbar } from './components/Navbar/Navbar';
import { ForceGraph, type ForceGraphHandle } from './components/Graph/ForceGraph';
import { StakeholderSidebar } from './components/Sidebar/StakeholderSidebar';
import { SearchBar } from './components/Search/SearchBar';
import { FilterPanel } from './components/Filters/FilterPanel';
import { TimelineSlider } from './components/Timeline/TimelineSlider';
import { AnalyticsPanel } from './components/Analytics/AnalyticsPanel';
import { EventSimulator } from './components/Analytics/EventSimulator';
import { Legend } from './components/Legend/Legend';
import { useGraphData, SIMULATION_EVENTS } from './hooks/useGraphData';
import { exportGraphAsJSON, exportSvgAsPng } from './utils/export';
import type { StakeholderType } from './types';

type ColorMode = 'type' | 'cluster' | 'risk';

export default function App() {
  const graph = useGraphData();
  const graphRef = useRef<ForceGraphHandle>(null);
  const [leftOpen, setLeftOpen] = useState(true);
  const [rightOpen, setRightOpen] = useState(true);
  const [colorMode, setColorMode] = useState<ColorMode>('type');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);

  const availableCountries = useMemo(
    () => [...new Set(graph.allNodes.map((n) => n.country))].sort(),
    [graph.allNodes]
  );
  const availableClusters = useMemo(
    () => [...new Set(graph.allNodes.map((n) => n.cluster))].filter((c) => c >= 0).sort((a, b) => a - b),
    [graph.allNodes]
  );

  const isCriticalSelected = graph.selectedNode
    ? graph.articulationPoints.has(graph.selectedNode.id)
    : false;

  const handleToggleType = (type: StakeholderType) => {
    graph.setFilters((prev) => ({
      ...prev,
      types: prev.types.includes(type) ? prev.types.filter((t) => t !== type) : [...prev.types, type],
    }));
  };

  const handleImport = async (file: File) => {
    const text = await file.text();
    try {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        throw new Error('Invalid GeoSphere dataset: expected { nodes: [], edges: [] }');
      }
      graph.importDataset(parsed);
    } catch (err) {
      console.error(err);
      alert('Could not import this file — expected a GeoSphere JSON export.');
    }
  };

  return (
    <div
      className={`flex h-screen w-full max-w-full flex-col gap-3 overflow-x-hidden p-3 ${fullscreen ? 'fixed inset-0 z-50 bg-void-950' : ''}`}
      onKeyDown={(e) => {
        if (e.key === '/' ) { e.preventDefault(); }
        if (e.key === 'Escape') graph.setSelectedNodeId(null);
        if (e.key === 'f') setFullscreen((v) => !v);
        if (e.key === 'r') graph.resetGraph();
      }}
      tabIndex={0}
    >
      <Navbar
        liveNodeCount={graph.nodes.length}
        onExportJSON={() => exportGraphAsJSON(graph.fullDataset)}
        onImportJSON={handleImport}
        onReset={graph.resetGraph}
        onFitToScreen={() => graphRef.current?.fitToScreen()}
        onScreenshot={() => {
          const svg = graphRef.current?.getSvgElement();
          if (svg) exportSvgAsPng(svg);
        }}
        onToggleShortcuts={() => setShowShortcuts((v) => !v)}
      />

      <div className="flex min-h-0 min-w-0 flex-1 gap-3">
        {/* Left rail */}
        <AnimatePresence initial={false}>
          {leftOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 300, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="flex min-h-0 shrink-0 flex-col gap-3 overflow-y-auto overflow-x-hidden"
            >
              <SearchBar
                nodes={graph.allNodes}
                query={graph.filters.searchQuery}
                onQueryChange={(q) => graph.setFilters((prev) => ({ ...prev, searchQuery: q }))}
                onSelect={(id) => graph.setSelectedNodeId(id)}
              />
              <FilterPanel
                filters={graph.filters}
                onChange={graph.setFilters}
                availableCountries={availableCountries}
                availableClusters={availableClusters}
              />
              <Legend activeTypes={graph.filters.types} onToggleType={handleToggleType} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Center: graph + timeline */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
          <div className="relative min-h-0 flex-1">
            <div className="glass-panel relative h-full w-full overflow-hidden">
              <ForceGraph
                ref={graphRef}
                nodes={graph.nodes}
                edges={graph.edges}
                selectedNodeId={graph.selectedNodeId}
                onSelectNode={graph.setSelectedNodeId}
                colorMode={colorMode}
                articulationPoints={graph.articulationPoints}
                propagation={graph.lastPropagation}
              />

              {/* Floating rail toggles */}
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
                <button
                  onClick={() => setLeftOpen((v) => !v)}
                  className="glass pointer-events-auto rounded-lg p-2 text-slate-400 hover:text-signal-cyan focus-ring"
                  aria-label="Toggle filters panel"
                >
                  {leftOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
                </button>

                <div className="pointer-events-auto flex items-center gap-1.5">
                  <ColorModeSwitcher colorMode={colorMode} setColorMode={setColorMode} />
                  <button
                    onClick={() => setRightOpen((v) => !v)}
                    className="glass rounded-lg p-2 text-slate-400 hover:text-signal-cyan focus-ring"
                    aria-label="Toggle analytics panel"
                  >
                    {rightOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <StakeholderSidebar
                node={graph.selectedNode}
                connected={graph.connectedStakeholders}
                isCritical={isCriticalSelected}
                onClose={() => graph.setSelectedNodeId(null)}
                onSelectConnected={graph.setSelectedNodeId}
              />
            </div>
          </div>

          <TimelineSlider selectedYear={graph.selectedYear} onChange={graph.setSelectedYear} />
        </div>

        {/* Right rail */}
        <AnimatePresence initial={false}>
          {rightOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="flex min-h-0 shrink-0 flex-col gap-3 overflow-y-auto overflow-x-hidden"
            >
              <AnalyticsPanel
                analytics={graph.analytics}
                allNodes={graph.allNodes}
                onSelectNode={graph.setSelectedNodeId}
              />
              <EventSimulator
                events={SIMULATION_EVENTS}
                nodes={graph.allNodes}
                onTrigger={graph.runSimulationEvent}
                onResetSimulation={graph.resetSimulation}
                lastEventKind={graph.lastPropagation?.eventKind ?? null}
                affectedCount={graph.lastPropagation?.steps.length ?? 0}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <ShortcutsOverlay open={showShortcuts} onClose={() => setShowShortcuts(false)} />
    </div>
  );
}

function ColorModeSwitcher({
  colorMode,
  setColorMode,
}: {
  colorMode: ColorMode;
  setColorMode: (m: ColorMode) => void;
}) {
  const modes: { key: ColorMode; label: string }[] = [
    { key: 'type', label: 'Type' },
    { key: 'cluster', label: 'Cluster' },
    { key: 'risk', label: 'Risk' },
  ];
  return (
    <div className="glass flex items-center gap-0.5 rounded-lg p-1">
      <Palette className="h-3.5 w-3.5 ml-1 mr-0.5 text-slate-500" />
      {modes.map((m) => (
        <button
          key={m.key}
          onClick={() => setColorMode(m.key)}
          className={`rounded-md px-2 py-1 text-[10.5px] font-mono transition-colors focus-ring ${
            colorMode === m.key ? 'bg-signal-cyan/15 text-signal-cyan' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}

function ShortcutsOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const shortcuts = [
    ['Esc', 'Close side panel'],
    ['F', 'Toggle fullscreen'],
    ['R', 'Reset graph'],
    ['Scroll', 'Zoom in / out'],
    ['Drag node', 'Pin stakeholder position'],
    ['Drag canvas', 'Pan the graph'],
  ];
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-[360px] p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-100">Keyboard Shortcuts</h3>
              <button onClick={onClose} className="text-slate-500 hover:text-slate-200 focus-ring rounded">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-2">
              {shortcuts.map(([key, desc]) => (
                <div key={key} className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">{desc}</span>
                  <kbd className="rounded-md border border-white/10 bg-white/5 px-2 py-1 font-mono text-[10px] text-slate-300">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
