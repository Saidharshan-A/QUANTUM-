import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, ReferenceLine
} from 'recharts';
import { SimulationResult } from '../types';
import { Maximize2, Activity, ShieldCheck, Crosshair, Hexagon, Terminal, Scan } from 'lucide-react';

const CrystalPanel: React.FC<{ 
  title: string; 
  subtitle?: string; 
  icon?: React.ReactNode;
  accentColor?: string;
  sysId?: string;
  children: React.ReactNode 
}> = ({ title, subtitle, icon, accentColor = "cyan", sysId = "SYS-01", children }) => (
  <div className="flex flex-col h-80 relative group">
    
    {/* Background & Shape */}
    <div className="absolute inset-0 bg-[#0a0b10]/60 backdrop-blur-md border border-white/5 clip-tech transition-all duration-500 group-hover:bg-[#0f111a]/80 group-hover:border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.3)]"></div>
    
    {/* Active Border Highlights */}
    <div className={`absolute top-0 left-0 w-24 h-[1px] bg-${accentColor}-500/0 group-hover:bg-${accentColor}-500 transition-all duration-700`}></div>
    <div className={`absolute bottom-0 right-0 w-24 h-[1px] bg-${accentColor}-500/0 group-hover:bg-${accentColor}-500 transition-all duration-700`}></div>
    
    {/* Technical Markers */}
    <div className="absolute top-0 right-0 p-2 opacity-30 group-hover:opacity-100 transition-opacity">
       <div className="w-2 h-2 border-r border-t border-white"></div>
    </div>
    <div className="absolute bottom-0 left-0 p-2 opacity-30 group-hover:opacity-100 transition-opacity">
       <div className="w-2 h-2 border-l border-b border-white"></div>
    </div>

    {/* Header */}
    <div className="relative z-10 flex items-center justify-between px-6 py-4 border-b border-white/5">
      <div className="flex items-center gap-4">
         <div className={`relative flex items-center justify-center w-8 h-8 rounded-sm bg-${accentColor}-500/10 text-${accentColor}-400 ring-1 ring-${accentColor}-500/30`}>
            {icon}
            <div className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-${accentColor}-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-[0_0_10px_currentColor]`}></div>
         </div>
         <div className="flex flex-col">
            <h3 className="text-white text-lg font-bold uppercase tracking-tight font-tech group-hover:text-glow-cyan transition-all duration-300 leading-none">
              {title}
            </h3>
            <span className="text-[10px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">{subtitle}</span>
         </div>
      </div>
      <div className="flex flex-col items-end gap-1">
         <span className="text-[10px] font-mono text-slate-600 font-bold group-hover:text-${accentColor}-500/70 transition-colors">{sysId}</span>
         <Scan className="w-3 h-3 text-slate-700 group-hover:text-white/50 transition-colors" />
      </div>
    </div>

    {/* Content Area */}
    <div className="relative z-10 flex-1 w-full min-h-0 p-5">
      {/* Dynamic Grid Background */}
      <div className="absolute inset-4 opacity-[0.03] pointer-events-none" 
           style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '30px 30px'}}>
      </div>
      {children}
    </div>
  </div>
);

const TechTooltip = ({ active, payload, label, unit }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#050505]/95 border border-slate-700 p-3 shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-xl clip-tech min-w-[150px]">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-2 mb-2">
          <span className="text-cyan-400 text-[10px] uppercase font-bold tracking-widest font-tech flex items-center gap-1.5">
             <Crosshair className="w-3 h-3" /> Target Lock
          </span>
        </div>
        <div className="flex flex-col">
           <span className="text-[10px] text-slate-500 font-mono mb-1">{label}</span>
           <div className="flex items-baseline gap-1.5">
             <span className="text-white text-xl font-bold font-tech tracking-wide glow-text-cyan">
               {payload[0].value}
             </span>
             <span className="text-[10px] text-slate-400 font-mono uppercase">{unit}</span>
           </div>
        </div>
      </div>
    );
  }
  return null;
};

interface EnergyChartProps {
  levels: number[];
  fermiLevel?: number;
}

export const EnergyChart: React.FC<EnergyChartProps> = ({ levels, fermiLevel: propFermiLevel }) => {
  const data = levels.map((energy, index) => ({
    n: `N-${index + 1}`,
    energy,
  }));
  
  // Use provided fermiLevel or calculate fallback
  const fermiLevel = propFermiLevel ?? (levels.length > 0 ? levels[Math.floor(levels.length / 2)] : 0);

  return (
    <CrystalPanel 
      title="Quantum States" 
      subtitle="Confinement Energy" 
      icon={<Activity className="w-4 h-4" />}
      accentColor="cyan"
      sysId="SEC-01"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} vertical={false} />
          <XAxis dataKey="n" stroke="#475569" tick={{fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 600}} axisLine={false} tickLine={false} />
          <YAxis stroke="#475569" tick={{fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 600}} axisLine={false} tickLine={false} />
          <Tooltip content={<TechTooltip unit="eV" />} cursor={{fill: 'rgba(0, 240, 255, 0.05)'}} />
          <ReferenceLine y={fermiLevel} stroke="#f472b6" strokeDasharray="3 3" opacity={0.7} label={{ position: 'insideTopRight', value: 'Fermi Lv.', fill: '#f472b6', fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 600 }} />
          <defs>
            <linearGradient id="energyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.9}/>
              <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.2}/>
            </linearGradient>
          </defs>
          <Bar dataKey="energy" fill="url(#energyGradient)" radius={[1, 1, 0, 0]} barSize={24} animationDuration={1000} />
        </BarChart>
      </ResponsiveContainer>
    </CrystalPanel>
  );
};

interface TunnelingChartProps {
  data: { barrierHeight: number; probability: number }[];
}

export const TunnelingChart: React.FC<TunnelingChartProps> = ({ data }) => {
  return (
    <CrystalPanel 
      title="Tunneling" 
      subtitle="Barrier Probability" 
      icon={<Maximize2 className="w-4 h-4" />}
      accentColor="purple"
      sysId="SEC-02"
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 20, right: 10, left: -25, bottom: 0 }}>
          <defs>
            <linearGradient id="colorProb" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#a855f7" stopOpacity={0.5}/>
              <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.15} vertical={false} />
          <XAxis dataKey="barrierHeight" stroke="#475569" tick={{fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 600}} axisLine={false} tickLine={false} />
          <YAxis stroke="#475569" tick={{fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 600}} axisLine={false} tickLine={false} />
          <Tooltip content={<TechTooltip unit="" />} />
          <Area type="step" dataKey="probability" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorProb)" animationDuration={1500} />
        </AreaChart>
      </ResponsiveContainer>
    </CrystalPanel>
  );
};

interface SustainabilityChartProps {
  metrics: SimulationResult['sustainabilityScore'];
  labels: SimulationResult['sustainabilityLabels'];
}

export const SustainabilityChart: React.FC<SustainabilityChartProps> = ({ metrics, labels }) => {
  const data = [
    { name: 'Tox', value: metrics.toxicity, fill: '#ef4444', label: labels.toxicity }, 
    { name: 'H2O', value: metrics.waterUsage, fill: '#38bdf8', label: labels.waterUsage },
    { name: 'Nrg', value: metrics.energyConsumption, fill: '#facc15', label: labels.energyConsumption },
    { name: 'Rcy', value: metrics.recyclability, fill: '#10b981', label: labels.recyclability },
  ];

  return (
    <CrystalPanel 
      title="Impact" 
      subtitle="Eco-Metrics" 
      icon={<ShieldCheck className="w-4 h-4" />}
      accentColor="emerald"
      sysId="SEC-03"
    >
       <div className="flex h-full">
         <div className="flex-1 h-full">
          <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.15} />
                <XAxis type="number" domain={[0, 1]} hide />
                <YAxis dataKey="name" type="category" width={40} stroke="#94a3b8" tick={{fontSize: 11, fontWeight: 700, fontFamily: 'Rajdhani'}} axisLine={false} tickLine={false} />
                <Tooltip cursor={{fill: '#fff', opacity: 0.05}} contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '4px', color: '#f1f5f9' }} itemStyle={{ fontSize: '12px', fontFamily: 'Rajdhani' }} />
                <Bar dataKey="value" radius={[0, 2, 2, 0]} barSize={8} background={{ fill: 'rgba(255,255,255,0.03)', radius: [0, 2, 2, 0] }} animationDuration={1000} />
              </BarChart>
          </ResponsiveContainer>
         </div>
       </div>
    </CrystalPanel>
  );
};