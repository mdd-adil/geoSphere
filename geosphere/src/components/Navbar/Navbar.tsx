import { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Globe2, Download, Upload, RotateCcw, Maximize2, Camera, Keyboard,
} from 'lucide-react';

interface NavbarProps {
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onReset: () => void;
  onFitToScreen: () => void;
  onScreenshot: () => void;
  onToggleShortcuts: () => void;
  liveNodeCount: number;
}

export function Navbar({
  onExportJSON,
  onImportJSON,
  onReset,
  onFitToScreen,
  onScreenshot,
  onToggleShortcuts,
  liveNodeCount,
}: NavbarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <header className="glass-panel flex items-center justify-between gap-4 px-5 py-3">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Globe2 className="h-6 w-6 text-signal-cyan" strokeWidth={1.5} />
          <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-signal-lime animate-pulseGlow" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display font-semibold text-[15px] tracking-tight text-slate-100">
              GeoSphere 
            </h1>
           
          </div>
          <p className="text-[11px] text-slate-500 font-mono">Stakeholder Relationship Intelligence</p>
        </div>
      </div>

      <div className="hidden md:flex items-center gap-1 text-[11px] font-mono text-slate-500">
        <span className="tabular">{liveNodeCount}</span>
        <span>stakeholders rendering</span>
        <span className="mx-2 text-slate-700">|</span>
        <span className="h-1.5 w-1.5 rounded-full bg-signal-lime inline-block mr-1" />
        <span>Sync OK</span>
      </div>

      <div className="flex items-center gap-1.5">
        <NavIconButton icon={Keyboard} label="Keyboard shortcuts" onClick={onToggleShortcuts} />
        <NavIconButton icon={Camera} label="Screenshot export" onClick={onScreenshot} />
        <NavIconButton icon={Maximize2} label="Fit to screen" onClick={onFitToScreen} />
        <NavIconButton icon={Download} label="Export JSON" onClick={onExportJSON} />
        
    
        <NavIconButton icon={RotateCcw} label="Reset graph" onClick={onReset} variant="danger" />
      </div>
    </header>
  );
}

function NavIconButton({
  icon: Icon,
  label,
  onClick,
  variant = 'default',
}: {
  icon: typeof Globe2;
  label: string;
  onClick: () => void;
  variant?: 'default' | 'danger';
}) {
  return (
    <motion.button
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.94 }}
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`group relative rounded-lg p-2 transition-colors focus-ring ${
        variant === 'danger'
          ? 'text-slate-500 hover:text-signal-rose hover:bg-signal-rose/10'
          : 'text-slate-400 hover:text-signal-cyan hover:bg-signal-cyan/10'
      }`}
    >
      <Icon className="h-4 w-4" strokeWidth={1.75} />
    </motion.button>
  );
}
