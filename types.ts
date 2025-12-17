export interface SustainabilityMetrics {
  toxicity: number; // 0-1
  waterUsage: number; // 0-1
  energyConsumption: number; // 0-1
  recyclability: number; // 0-1
}

export interface Material {
  id: string;
  name: string;
  bandgap: number; // eV
  latticeConstant: number; // nm
  sustainability: SustainabilityMetrics;
  isHybrid?: boolean;
}

export interface SimulationResult {
  energyLevels: number[]; // eV
  fermiLevel: number; // eV
  tunnelingData: { barrierHeight: number; probability: number }[];
  sustainabilityScore: SustainabilityMetrics;
  sustainabilityLabels: Record<keyof SustainabilityMetrics, string>;
}

export type SustainabilityLabel = 'Low' | 'Moderate' | 'High';