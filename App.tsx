import React, { useState, useEffect, useMemo } from 'react';
import { Material } from './types';
import { PREDEFINED_MATERIALS } from './constants';
import { inferSustainability, runSimulation } from './utils/physics';
import { EnergyChart, TunnelingChart, SustainabilityChart } from './components/Charts';
import { AIAnalysis } from './components/AIAnalysis';
import { Atom, Layers, Database, ArrowRight, Settings2, Sparkles, Clock, SignalHigh, Box, Loader2, Power, Hexagon, ScanLine, CircuitBoard, Orbit, ChevronRight, Menu, Cpu, Fingerprint, Lock, Shield, Grid, Monitor, Radio, X, Plus, FlaskConical } from 'lucide-react';

const BootScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [status, setStatus] = useState("BIOS_CHECK_OK");
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setStatus("SYSTEM_READY");
          setTimeout(onComplete, 600);
          return 100;
        }
        return prev + 4;
      });
    }, 20);

    const timeouts = [
      setTimeout(() => setStatus("LOADING_KERNEL..."), 500),
      setTimeout(() => setStatus("MOUNTING_VOLUMES..."), 1000),
      setTimeout(() => setStatus("DECRYPTING_SECURE_ENCLAVE..."), 1500)
    ];

    return () => {
      clearInterval(interval);
      timeouts.forEach(clearTimeout);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#020203] flex flex-col items-center justify-center font-mono cursor-wait overflow-hidden">
       {/* Ambient glow */}
       <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#000_100%)] z-0"></div>
       
       <div className="relative z-10 flex flex-col items-center gap-10">
          {/* Biometric Scanner Visual */}
          <div className="relative w-40 h-40 flex items-center justify-center">
             <div className="absolute inset-0 border border-cyan-900/40 rounded-full"></div>
             <div className="absolute inset-0 border-t border-cyan-500 animate-[spin_2s_linear_infinite]"></div>
             <div className="absolute inset-4 border border-cyan-900/40 rounded-full"></div>
             <div className="absolute inset-4 border-b border-cyan-500 animate-[spin_2s_linear_infinite_reverse]"></div>
             
             <div className="absolute inset-0 flex items-center justify-center">
                <Fingerprint className={`w-16 h-16 text-cyan-500 ${progress < 100 ? 'animate-pulse' : ''}`} />
             </div>
          </div>

          <div className="w-80 space-y-2">
             <div className="flex justify-between text-[10px] text-cyan-400 font-bold tracking-widest font-tech uppercase">
                <span>{status}</span>
                <span>{Math.round(progress)}%</span>
             </div>
             <div className="w-full h-1 bg-slate-900 rounded-sm overflow-hidden border border-slate-800">
                <div className="h-full bg-cyan-500 shadow-[0_0_10px_cyan]" style={{width: `${progress}%`}}></div>
             </div>
          </div>
       </div>
    </div>
  );
};

interface HybridBuilderProps {
  isOpen: boolean;
  onClose: () => void;
  availableMaterials: Material[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

const HybridBuilderModal: React.FC<HybridBuilderProps> = ({ isOpen, onClose, availableMaterials, selectedIds, onToggle }) => {
  if (!isOpen) return null;

  // Calculate live preview stats
  const selectedMats = availableMaterials.filter(m => selectedIds.includes(m.id));
  const avgBandgap = selectedMats.length ? (selectedMats.reduce((a, b) => a + b.bandgap, 0) / selectedMats.length).toFixed(2) : "0.00";
  const avgLattice = selectedMats.length ? (selectedMats.reduce((a, b) => a + b.latticeConstant, 0) / selectedMats.length).toFixed(3) : "0.000";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onClose} />
      <div className="relative w-full max-w-5xl bg-[#05060a] border border-cyan-500/30 rounded-lg shadow-[0_0_80px_rgba(0,240,255,0.15)] overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/5 relative overflow-hidden">
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
            <div className="flex items-center gap-4 relative z-10">
                <div className="p-2 bg-cyan-500/10 rounded border border-cyan-500/30">
                   <Layers className="w-6 h-6 text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white font-tech tracking-widest uppercase leading-none">Composite Architect</h2>
                  <p className="text-[10px] text-slate-500 font-mono tracking-wider mt-1">SELECT COMPONENTS FOR HETEROSTRUCTURE SIMULATION</p>
                </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors relative z-10 group">
                <X className="w-6 h-6 text-slate-400 group-hover:text-white" />
            </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-[#030304]">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {availableMaterials.map((mat) => {
                    const isSelected = selectedIds.includes(mat.id);
                    return (
                        <div 
                            key={mat.id}
                            onClick={() => onToggle(mat.id)}
                            className={`
                                relative p-6 rounded-sm cursor-pointer border transition-all duration-300 group overflow-hidden
                                ${isSelected 
                                    ? 'bg-cyan-950/20 border-cyan-500 shadow-[0_0_30px_rgba(6,182,212,0.15)]' 
                                    : 'bg-[#0a0b10] border-white/10 hover:border-cyan-500/40 hover:bg-white/5'}
                            `}
                        >
                            {isSelected && <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-cyan-500/20 to-transparent -mr-8 -mt-8 rotate-45"></div>}
                            
                            <div className="flex justify-between items-start mb-6">
                                <h3 className={`font-tech text-xl font-bold uppercase tracking-wide ${isSelected ? 'text-white' : 'text-slate-400 group-hover:text-white'}`}>{mat.name}</h3>
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-all ${isSelected ? 'border-cyan-500 bg-cyan-500' : 'border-slate-600 group-hover:border-cyan-400'}`}>
                                    {isSelected && <div className="w-1.5 h-1.5 bg-black rounded-full" />}
                                </div>
                            </div>
                            
                            <div className="space-y-3 font-mono text-xs text-slate-500">
                                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                    <span className="uppercase tracking-wider">Bandgap</span>
                                    <span className={`font-bold ${isSelected ? 'text-cyan-300' : 'text-slate-300'}`}>{mat.bandgap} eV</span>
                                </div>
                                <div className="flex justify-between items-center border-b border-white/5 pb-2">
                                    <span className="uppercase tracking-wider">Lattice</span>
                                    <span className={`font-bold ${isSelected ? 'text-cyan-300' : 'text-slate-300'}`}>{mat.latticeConstant} nm</span>
                                </div>
                                <div className="pt-1 flex items-center justify-between">
                                  <span className="uppercase tracking-wider">Eco-Rating</span>
                                  <div className="flex gap-1">
                                    <div className={`w-1.5 h-1.5 rounded-full ${mat.sustainability.toxicity < 0.3 ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                    <div className={`w-1.5 h-1.5 rounded-full ${mat.sustainability.energyConsumption < 0.3 ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                    <div className={`w-1.5 h-1.5 rounded-full ${mat.sustainability.recyclability > 0.7 ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                                  </div>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>

        {/* Footer Stats */}
        <div className="p-6 border-t border-white/10 bg-[#020203] flex flex-col md:flex-row items-center justify-between gap-8 relative z-20">
            <div className="flex gap-12 items-center">
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono mb-1">Est. Bandgap</span>
                    <span className="text-3xl font-bold text-white font-tech leading-none">{avgBandgap} <span className="text-sm text-cyan-500">eV</span></span>
                </div>
                <div className="w-[1px] h-8 bg-white/10"></div>
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono mb-1">Est. Lattice</span>
                    <span className="text-3xl font-bold text-white font-tech leading-none">{avgLattice} <span className="text-sm text-cyan-500">nm</span></span>
                </div>
                <div className="w-[1px] h-8 bg-white/10"></div>
                <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-mono mb-1">Layers</span>
                    <span className="text-3xl font-bold text-white font-tech leading-none">{selectedMats.length} <span className="text-sm text-slate-500">/ {availableMaterials.length}</span></span>
                </div>
            </div>

            <button 
                onClick={onClose}
                disabled={selectedMats.length === 0}
                className="px-8 py-4 bg-cyan-600 hover:bg-cyan-500 text-black font-bold uppercase tracking-[0.2em] font-tech rounded-sm transition-all shadow-[0_0_25px_rgba(6,182,212,0.4)] disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-3 group"
            >
                <FlaskConical className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                Initialize Simulation
            </button>
        </div>
      </div>
    </div>
  )
}

const App: React.FC = () => {
  const [booting, setBooting] = useState(true);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>(PREDEFINED_MATERIALS[0].id);
  const [hybridMaterials, setHybridMaterials] = useState<string[]>([]);
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isHybridMode = selectedMaterialId === 'hybrid';

  const currentMaterial: Material = useMemo(() => {
    if (isHybridMode) {
      const components = PREDEFINED_MATERIALS.filter(m => hybridMaterials.includes(m.id));
      if (components.length === 0) {
        return {
          id: 'hybrid-placeholder',
          name: 'Composite: Empty',
          bandgap: 0,
          latticeConstant: 0,
          sustainability: { toxicity: 0, waterUsage: 0, energyConsumption: 0, recyclability: 0 },
          isHybrid: true
        };
      }
      const avgBandgap = components.reduce((sum, m) => sum + m.bandgap, 0) / components.length;
      const avgLattice = components.reduce((sum, m) => sum + m.latticeConstant, 0) / components.length;
      return {
        id: 'hybrid-custom',
        name: `Hybrid: ${components.map(c => c.name.split(' ')[0]).join('+')}`,
        bandgap: parseFloat(avgBandgap.toFixed(2)),
        latticeConstant: parseFloat(avgLattice.toFixed(3)),
        sustainability: inferSustainability(components),
        isHybrid: true
      };
    } else {
      return PREDEFINED_MATERIALS.find(m => m.id === selectedMaterialId) || PREDEFINED_MATERIALS[0];
    }
  }, [selectedMaterialId, hybridMaterials]);

  const simulationResults = useMemo(() => {
    return runSimulation(currentMaterial);
  }, [currentMaterial]);

  const toggleHybridComponent = (id: string) => {
    setHybridMaterials(prev => 
      prev.includes(id) ? prev.filter(mid => mid !== id) : [...prev, id]
    );
  };

  const handleHybridClick = () => {
    setSelectedMaterialId('hybrid');
    setIsBuilderOpen(true);
  };

  if (booting) {
    return <BootScreen onComplete={() => setBooting(false)} />;
  }

  return (
    <div className="flex h-screen overflow-hidden text-slate-300 font-sans animate-in fade-in duration-1000 bg-[#020203]">
      
      <HybridBuilderModal 
        isOpen={isBuilderOpen}
        onClose={() => setIsBuilderOpen(false)}
        availableMaterials={PREDEFINED_MATERIALS}
        selectedIds={hybridMaterials}
        onToggle={toggleHybridComponent}
      />

      {/* Floating Dock Sidebar (Desktop) */}
      <aside className="hidden md:flex flex-col w-20 m-6 bg-[#0a0b10]/90 backdrop-blur-2xl border border-white/5 rounded-2xl items-center py-10 z-30 shadow-[0_0_50px_rgba(0,0,0,0.5)] justify-between h-[calc(100vh-3rem)]">
         <div className="flex flex-col gap-10 items-center w-full">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/5 flex items-center justify-center border border-cyan-500/20 shadow-[0_0_30px_rgba(0,240,255,0.1)] group cursor-pointer hover:border-cyan-500/50 transition-colors">
               <Atom className="w-6 h-6 text-cyan-400 group-hover:animate-[spin_4s_linear_infinite]" />
            </div>

            <nav className="flex flex-col gap-6 w-full items-center mt-4">
               <div className="group relative">
                  <div className="p-3.5 rounded-xl bg-white/5 text-slate-300 cursor-pointer hover:bg-cyan-500/10 hover:text-cyan-400 transition-all border border-transparent hover:border-cyan-500/30">
                     <Database className="w-5 h-5" />
                  </div>
                  <div className="absolute left-full ml-5 top-1/2 -translate-y-1/2 bg-[#0a0b10] border border-white/10 px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 text-cyan-400 font-tech shadow-xl">
                     Material DB
                  </div>
               </div>
               
               <div className="group relative">
                  <div className="p-3.5 rounded-xl text-slate-500 cursor-pointer hover:bg-white/5 hover:text-white transition-all">
                     <Settings2 className="w-5 h-5" />
                  </div>
                   <div className="absolute left-full ml-5 top-1/2 -translate-y-1/2 bg-[#0a0b10] border border-white/10 px-3 py-1.5 rounded text-[10px] uppercase font-bold tracking-wider opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50 text-white font-tech shadow-xl">
                     Config
                  </div>
               </div>
            </nav>
         </div>

         <div className="flex flex-col gap-4 items-center">
            <div className="relative group cursor-pointer">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_15px_#10b981]"></div>
              <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-75"></div>
            </div>
         </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Top Header */}
        <header className="h-28 flex items-center justify-between px-8 md:px-16 z-20">
           <div>
              <h1 className="text-3xl font-bold text-white tracking-tighter flex items-center gap-3 font-tech">
                 <span>QUANTUM</span>
                 <span className="text-cyan-500">LABS</span>
                 <span className="text-[9px] px-2 py-1 rounded-sm border border-white/10 text-slate-400 uppercase tracking-[0.2em] font-medium bg-white/5 font-mono ml-4">
                    Research Unit 04
                 </span>
              </h1>
           </div>

           <div className="flex items-center gap-10">
              <div className="hidden md:flex flex-col items-end border-r border-white/10 pr-8">
                 <span className="text-xl font-bold text-white tracking-widest font-tech leading-none">{time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                 <span className="text-[9px] text-cyan-500 font-mono tracking-[0.3em] uppercase mt-1">Utc+0 System Time</span>
              </div>
               <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full border border-white/10 bg-[#0a0b10] flex items-center justify-center shadow-lg">
                     <Monitor className="w-5 h-5 text-slate-400" />
                  </div>
               </div>
           </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto px-6 md:px-16 pb-12 scrollbar-thin">
           <div className="max-w-[1600px] mx-auto space-y-20">
              
              {/* Hero Section */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[500px] relative">
                 
                 {/* Text Content */}
                 <div className="lg:col-span-5 space-y-12 animate-in slide-in-from-bottom-8 duration-700 relative z-10">
                    <div className="inline-flex items-center gap-4 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-950/20 backdrop-blur-sm">
                       <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                        </span>
                       <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-cyan-300 shadow-cyan-500/50">
                          {currentMaterial.isHybrid ? 'Composite Analysis Mode' : 'Single Layer Analysis'}
                       </span>
                    </div>

                    <div>
                      <h2 className="text-8xl md:text-[7rem] font-bold text-white tracking-tighter leading-[0.8] drop-shadow-2xl font-tech break-words">
                         {currentMaterial.name.split(':')[0]}
                         <span className="block text-4xl text-cyan-500 mt-2">{currentMaterial.name.split(':')[1]}</span>
                      </h2>
                      <div className="h-2 w-32 bg-cyan-500 mt-6 mb-6"></div>
                      <p className="text-slate-400 text-lg leading-relaxed max-w-lg font-light">
                        Advanced quantum simulation initialized. Calculating electronic band structure, tunneling probabilities, and lifecycle impact in real-time.
                      </p>

                      {/* Explicit Hybrid Configure Button in Text Area if Hybrid Selected */}
                      {isHybridMode && (
                        <button 
                          onClick={() => setIsBuilderOpen(true)}
                          className="mt-6 flex items-center gap-2 px-5 py-2.5 bg-cyan-500/10 border border-cyan-500/40 rounded text-cyan-400 hover:bg-cyan-500/20 hover:text-white transition-all font-tech uppercase tracking-widest text-sm"
                        >
                          <Settings2 className="w-4 h-4" />
                          Configure Composite
                        </button>
                      )}
                    </div>

                    {/* Data Chip Selectors */}
                    <div className="flex flex-wrap gap-4 pt-4">
                       {PREDEFINED_MATERIALS.map(mat => (
                          <button
                             key={mat.id}
                             onClick={() => setSelectedMaterialId(mat.id)}
                             className={`
                                relative h-12 px-6 rounded-sm text-[11px] uppercase font-bold tracking-[0.2em] transition-all duration-300 clip-tag border group
                                ${selectedMaterialId === mat.id 
                                  ? 'bg-cyan-500 text-black border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.6)]' 
                                  : 'bg-[#0a0b10] text-slate-400 border-white/20 hover:border-cyan-500/50 hover:text-white'}
                             `}
                          >
                             <span className="relative z-10 font-tech">{mat.name.split(' ')[0]}</span>
                          </button>
                       ))}
                       <button
                             onClick={handleHybridClick}
                             className={`
                                relative h-12 px-6 rounded-sm text-[11px] uppercase font-bold tracking-[0.2em] transition-all duration-300 clip-tag border flex items-center gap-2
                                ${selectedMaterialId === 'hybrid'
                                   ? 'bg-purple-600 text-white border-purple-400 shadow-[0_0_20px_rgba(147,51,234,0.6)]'
                                   : 'bg-[#0a0b10] text-slate-400 border-white/20 hover:border-purple-500/50 hover:text-white'}
                             `}
                          >
                             <span className="font-tech">Hybrid</span>
                             {selectedMaterialId === 'hybrid' && <Settings2 className="w-3 h-3 animate-spin-slow" />}
                          </button>
                    </div>
                 </div>

                 {/* 3D Containment Field Model */}
                 <div className="lg:col-span-7 relative h-[600px] flex items-center justify-center perspective-[1200px] overflow-visible">
                    
                    {/* Background Bloom */}
                    <div className="absolute inset-0 bg-gradient-to-t from-cyan-500/10 to-transparent rounded-full blur-[120px]"></div>
                    
                    {/* The Reactor / Containment Field */}
                    <div className="relative w-[500px] h-[500px] [transform-style:preserve-3d] animate-[float_8s_ease-in-out_infinite]">
                        
                        {/* Outer Containment Ring */}
                        <div className="absolute inset-0 border border-cyan-500/20 rounded-full animate-[spin_30s_linear_infinite]" style={{borderWidth: '1px'}}></div>
                        <div className="absolute inset-0 border-t border-b border-cyan-500/50 rounded-full animate-[spin_30s_linear_infinite]"></div>
                        
                        {/* Inner Rotating Shields */}
                        <div className="absolute inset-20 border-2 border-slate-700/50 rounded-full animate-[spin_20s_linear_infinite_reverse]" style={{transform: 'rotateX(75deg)'}}></div>
                        <div className="absolute inset-32 border-2 border-cyan-500/30 rounded-full animate-[spin_15s_linear_infinite]" style={{transform: 'rotateY(75deg)'}}></div>
                        
                        {/* Core Energy */}
                        <div className="absolute inset-0 m-auto w-40 h-40 bg-black rounded-full border border-cyan-400/50 flex items-center justify-center shadow-[0_0_80px_rgba(0,240,255,0.4)] z-10 animate-pulse">
                           {isHybridMode && hybridMaterials.length > 1 ? (
                              <div className="relative w-full h-full flex items-center justify-center">
                                 <Grid className="w-16 h-16 text-purple-400 animate-pulse" />
                              </div>
                           ) : (
                              <Hexagon className="w-16 h-16 text-white animate-[spin_10s_linear_infinite]" />
                           )}
                           <div className="absolute inset-0 bg-cyan-400/10 rounded-full animate-ping"></div>
                        </div>
                        
                        {/* Orbiting Particles */}
                        <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-white rounded-full shadow-[0_0_15px_white] animate-[orbit_4s_linear_infinite] origin-[180px_0]"></div>
                        <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-purple-400 rounded-full shadow-[0_0_15px_purple] animate-[orbit_6s_linear_infinite] origin-[-200px_50px]"></div>

                    </div>

                    {/* Floating HUD Elements */}
                    <div className="absolute top-24 right-10 flex flex-col items-end animate-in fade-in slide-in-from-right-8 duration-1000">
                       <div className="flex items-center gap-3">
                          <div className="text-[40px] font-bold text-white font-tech leading-none">{currentMaterial.latticeConstant}</div>
                          <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest flex flex-col text-right">
                             <span>Lattice</span>
                             <span>Const (nm)</span>
                          </div>
                       </div>
                       <div className="w-32 h-1 bg-gradient-to-l from-cyan-500 to-transparent mt-2"></div>
                    </div>

                    <div className="absolute bottom-32 left-0 flex flex-col items-start animate-in fade-in slide-in-from-left-8 duration-1000">
                       <div className="flex items-center gap-3">
                           <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest flex flex-col">
                             <span>Bandgap</span>
                             <span>Energy (eV)</span>
                          </div>
                          <div className="text-[40px] font-bold text-purple-400 font-tech leading-none">{currentMaterial.bandgap}</div>
                       </div>
                       <div className="w-32 h-1 bg-gradient-to-r from-purple-500 to-transparent mt-2"></div>
                    </div>
                 </div>
              </div>

              {/* Data Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 animate-in slide-in-from-bottom-8 duration-700 delay-100">
                  <EnergyChart levels={simulationResults.energyLevels} fermiLevel={simulationResults.fermiLevel} />
                </div>
                <div className="lg:col-span-1 animate-in slide-in-from-bottom-8 duration-700 delay-200">
                  <TunnelingChart data={simulationResults.tunnelingData} />
                </div>
                <div className="lg:col-span-1 animate-in slide-in-from-bottom-8 duration-700 delay-300">
                  <SustainabilityChart 
                    metrics={simulationResults.sustainabilityScore} 
                    labels={simulationResults.sustainabilityLabels}
                  />
                </div>
              </div>

              {/* AI Section */}
              <div className="pb-20">
                 <div className="flex items-center gap-4 mb-8">
                    <div className="w-10 h-[1px] bg-cyan-500"></div>
                    <h3 className="text-sm font-bold uppercase tracking-[0.3em] text-white font-tech">Neural Analysis Link</h3>
                 </div>
                 <AIAnalysis material={currentMaterial} simulation={simulationResults} />
              </div>

           </div>
        </main>
      </div>
      
      {/* Global CSS for orbiting particles */}
      <style>{`
        @keyframes orbit {
          from { transform: rotate(0deg) translateX(100px) rotate(0deg); }
          to { transform: rotate(360deg) translateX(100px) rotate(-360deg); }
        }
      `}</style>
    </div>
  );
};

export default App;