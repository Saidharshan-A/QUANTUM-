import React, { useState, useEffect, useRef } from 'react';
import { Material, SimulationResult } from '../types';
import { Terminal, Cpu, AlertTriangle, RefreshCw, Server, Aperture, Network, CheckCircle } from 'lucide-react';

const BACKEND_URL = 'http://localhost:8000';

interface AIAnalysisProps {
  material: Material;
  simulation: SimulationResult;
}

interface CortexResponse {
  summary: string;
  assumptions: string[];
  confidence_score: number;
  quantum_states: { n: number; energy_meV: number }[];
  tunneling_curve: { energy_eV: number; probability: number }[];
  impact: {
    toxicity: number;
    water_usage: number;
    energy_intensity: number;
    recyclability: number;
  };
}

export const AIAnalysis: React.FC<AIAnalysisProps> = ({ material, simulation }) => {
  const [fullAnalysis, setFullAnalysis] = useState<string>('');
  const [displayedAnalysis, setDisplayedAnalysis] = useState<string>('');
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const typingIndex = useRef(0);
  const typingTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setFullAnalysis('');
    setDisplayedAnalysis('');
    setAssumptions([]);
    setConfidence(null);
    setError(null);
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
  }, [material.id, material.isHybrid]);

  useEffect(() => {
    if (fullAnalysis) {
      typingIndex.current = 0;
      setDisplayedAnalysis('');
      
      const typeChar = () => {
        if (typingIndex.current < fullAnalysis.length) {
          setDisplayedAnalysis(prev => prev + fullAnalysis.charAt(typingIndex.current));
          typingIndex.current++;
          const delay = Math.random() * 5 + 5; 
          typingTimeout.current = setTimeout(typeChar, delay);
        }
      };
      typeChar();
    }
    return () => {
      if (typingTimeout.current) clearTimeout(typingTimeout.current);
    };
  }, [fullAnalysis]);

  const generateAnalysis = async () => {
    setLoading(true);
    setError(null);
    setFullAnalysis('');
    setDisplayedAnalysis('');
    setAssumptions([]);
    setConfidence(null);

    try {
      // Map material name to backend material_id
      const materialIdMap: Record<string, string> = {
        'graphene': 'graphene',
        'Graphene': 'graphene',
        'mos2': 'mos2',
        'Molybdenum Disulfide (MoS₂)': 'mos2',
        'hbn': 'hbn',
        'Hexagonal Boron Nitride (h-BN)': 'hbn',
        'ws2': 'ws2',
        'Tungsten Disulfide (WS₂)': 'ws2',
      };

      const materialId = materialIdMap[material.name] || materialIdMap[material.id] || material.id.toLowerCase();
      
      // Use lattice constant as thickness for quantum confinement
      const thickness = material.latticeConstant * 10; // Scale for realistic confinement

      const response = await fetch(`${BACKEND_URL}/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          material: materialId,
          thickness_nm: thickness,
          substrate: 'SiO2'
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: CortexResponse = await response.json();
      
      setFullAnalysis(data.summary);
      setAssumptions(data.assumptions);
      setConfidence(data.confidence_score);

    } catch (err) {
      console.error('Cortex Analysis Error:', err);
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError('BACKEND_OFFLINE: Start server with "python backend/main.py"');
      } else {
        setError(`ANALYSIS_FAILED: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-8 font-mono text-sm relative group animate-in slide-in-from-bottom-8 duration-1000">
      
      <div className="relative bg-[#020203]/90 backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden flex flex-col md:flex-row min-h-[240px] shadow-2xl transition-all duration-300 hover:shadow-[0_0_60px_rgba(6,182,212,0.15)] group-hover:border-cyan-500/30">
        
        {/* Left: Quantum Core Visual */}
        <div className="w-full md:w-72 bg-[#05060a] border-b md:border-b-0 md:border-r border-white/5 p-8 flex flex-col items-center justify-between relative overflow-hidden">
          
          <div className="absolute inset-0 opacity-10 pointer-events-none" 
              style={{backgroundImage: 'radial-gradient(circle at center, #00f0ff 1px, transparent 1px)', backgroundSize: '40px 40px'}}></div>

          <div className="relative z-10 w-full flex flex-col items-center flex-1 justify-center">
             
             {/* The Quantum Core */}
            <div className="relative w-32 h-32 flex items-center justify-center mb-6">
               {/* Orbital Rings */}
               <div className={`absolute inset-0 rounded-full border border-cyan-500/20 ${loading ? 'animate-[spin_1s_linear_infinite]' : 'animate-[spin_10s_linear_infinite]'}`}></div>
               <div className={`absolute inset-2 rounded-full border-t-2 border-b-2 border-cyan-500/30 ${loading ? 'animate-[spin_2s_linear_infinite_reverse]' : 'animate-[spin_8s_linear_infinite_reverse]'}`}></div>
               <div className={`absolute inset-6 rounded-full border-l-2 border-r-2 border-purple-500/40 ${loading ? 'animate-[spin_0.5s_linear_infinite]' : 'animate-[spin_6s_linear_infinite]'}`}></div>
               
               {/* Central Singularity */}
               <div className={`relative w-12 h-12 bg-black rounded-full flex items-center justify-center border border-cyan-500 shadow-[0_0_30px_rgba(0,240,255,0.4)] ${loading ? 'animate-pulse' : ''}`}>
                   <Aperture className={`w-6 h-6 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
                   {loading && <div className="absolute inset-0 bg-cyan-400/20 rounded-full animate-ping"></div>}
               </div>
            </div>
            
            <div className="text-center w-full relative z-20">
              <h4 className="text-lg text-white font-bold uppercase tracking-widest font-tech mb-1">Cortex AI</h4>
              <p className="text-[10px] text-slate-500 tracking-[0.2em] mb-4 font-mono">PIB+WKB_ENGINE_V1</p>
              
              {confidence !== null && (
                <div className="mb-4 flex items-center justify-center gap-2">
                  <CheckCircle className="w-3 h-3 text-emerald-500" />
                  <span className="text-[10px] text-emerald-400 font-mono">
                    CONFIDENCE: {(confidence * 100).toFixed(0)}%
                  </span>
                </div>
              )}
              
              {!loading && (
                <button
                  onClick={generateAnalysis}
                  className="w-full py-3 bg-cyan-950/20 hover:bg-cyan-500/10 border border-cyan-500/30 hover:border-cyan-400 text-cyan-400 hover:text-white text-[11px] uppercase font-bold tracking-[0.25em] rounded-[2px] transition-all duration-300 flex items-center justify-center gap-3 group/btn shadow-[0_0_20px_rgba(0,0,0,0.5)]"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Execute Analysis</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right: Output Terminal */}
        <div className="flex-1 bg-[#020203] relative flex flex-col">
           {/* Terminal Header */}
           <div className="h-10 bg-white/[0.02] border-b border-white/5 flex items-center justify-between px-6">
              <div className="flex items-center gap-3">
                 <Terminal className="w-3.5 h-3.5 text-slate-500" />
                 <span className="text-[10px] text-slate-500 font-mono uppercase tracking-[0.2em]">/cortex/analysis.out</span>
              </div>
              <div className="flex items-center gap-2">
                 <Server className="w-3.5 h-3.5 text-slate-700" />
                 <div className={`w-1.5 h-1.5 rounded-full ${loading ? 'bg-amber-500 animate-pulse shadow-[0_0_10px_orange]' : 'bg-emerald-500 shadow-[0_0_10px_emerald]'}`}></div>
              </div>
           </div>

           {/* Terminal Content */}
           <div className="flex-1 p-8 font-mono text-sm leading-7 text-slate-300 relative overflow-hidden">
              {/* Scanline Overlay */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,20,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none opacity-20"></div>

              {loading && (
                 <div className="space-y-4">
                    <div className="flex items-center gap-3 text-xs text-cyan-500 uppercase tracking-widest font-bold">
                       <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                       <span>Running Physics Simulation...</span>
                    </div>
                    <div className="text-[10px] text-slate-600 space-y-1 pl-5 border-l border-slate-800/50 font-mono">
                       <p className="animate-pulse">{'>>'} Model: PIB + WKB</p>
                       <p className="delay-75">{'>>'} Computing E_n = n²h²/8mL²</p>
                       <p className="delay-150">{'>>'} Computing T(E) = exp(-2κa)</p>
                    </div>
                 </div>
              )}

              {error && (
                 <div className="p-4 bg-red-950/10 border-l-2 border-red-500 flex gap-4 items-start animate-in slide-in-from-left-2">
                    <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                    <div>
                       <div className="text-xs font-bold text-red-500 uppercase tracking-wider font-tech">System Alert</div>
                       <p className="text-xs text-red-400/70">{error}</p>
                    </div>
                 </div>
              )}

              {displayedAnalysis && (
                 <div className="animate-in fade-in duration-500 relative z-20 space-y-4">
                    <div>
                      <span className="text-cyan-500 mr-3 select-none text-lg">›</span>
                      <span className="text-slate-200 drop-shadow-sm leading-relaxed">{displayedAnalysis}</span>
                      <span className="inline-block w-2.5 h-5 bg-cyan-500/50 ml-1 animate-pulse align-middle"></span>
                    </div>
                    
                    {assumptions.length > 0 && displayedAnalysis.length === fullAnalysis.length && (
                      <div className="mt-6 pt-4 border-t border-white/5">
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-2">Model Assumptions:</p>
                        <ul className="text-[11px] text-slate-400 space-y-1">
                          {assumptions.map((a, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-cyan-500/50">•</span>
                              {a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                 </div>
              )}

              {!loading && !error && !displayedAnalysis && (
                 <div className="h-full flex flex-col items-center justify-center opacity-10 select-none">
                    <Network className="w-16 h-16 text-white mb-4" />
                    <p className="text-xs uppercase tracking-[0.4em] text-white font-bold font-tech">Terminal Standby</p>
                 </div>
              )}
           </div>
        </div>

      </div>
    </div>
  );
};
