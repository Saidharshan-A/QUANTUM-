import { Material, SimulationResult, SustainabilityMetrics } from '../types';
import { QUANTUM_STATES_DATA, TUNNELING_DATA } from '../constants';

// Interpret Sustainability Score
export const getSustainabilityLabel = (value: number): string => {
  if (value < 0.3) return 'Low';
  if (value < 0.7) return 'Moderate';
  return 'High';
};

// Get material ID from name
const getMaterialId = (material: Material): string => {
  const nameMap: Record<string, string> = {
    'Graphene': 'graphene',
    'Molybdenum Disulfide (MoS₂)': 'mos2',
    'Hexagonal Boron Nitride (h-BN)': 'hbn',
    'Tungsten Disulfide (WS₂)': 'ws2',
  };
  return nameMap[material.name] || material.id.toLowerCase();
};

// Calculate Energy Levels using calibrated data
// Returns energy in eV (for chart display)
export const calculateEnergyLevels = (material: Material): number[] => {
  const materialId = getMaterialId(material);
  const data = QUANTUM_STATES_DATA[materialId];
  
  if (data) {
    return data.energies;
  }
  
  // Fallback for unknown materials
  return [0.20, 0.45, 0.80, 1.20, 1.60];
};

// Get Fermi level for a material (eV)
export const getFermiLevel = (material: Material): number => {
  const materialId = getMaterialId(material);
  const data = QUANTUM_STATES_DATA[materialId];
  return data?.fermiLevel || 0.9;
};

// Calculate Tunneling Probability using calibrated data
// Interpolates between calibrated points for smooth curve
export const calculateTunneling = (
  material: Material
): { barrierHeight: number; probability: number }[] => {
  const materialId = getMaterialId(material);
  const calibratedData = TUNNELING_DATA[materialId];
  
  if (!calibratedData || calibratedData.length === 0) {
    // Fallback
    return [
      { barrierHeight: 0.3, probability: 0.02 },
      { barrierHeight: 0.5, probability: 0.01 },
      { barrierHeight: 1.0, probability: 0.002 },
      { barrierHeight: 1.5, probability: 0.0005 },
      { barrierHeight: 2.0, probability: 0.0001 },
    ];
  }
  
  // Generate interpolated curve with more points for smooth display
  const result: { barrierHeight: number; probability: number }[] = [];
  const minBarrier = calibratedData[0].barrier;
  const maxBarrier = calibratedData[calibratedData.length - 1].barrier;
  const numPoints = 20;
  
  for (let i = 0; i < numPoints; i++) {
    const barrier = minBarrier + (i / (numPoints - 1)) * (maxBarrier - minBarrier);
    const probability = interpolateProbability(calibratedData, barrier);
    result.push({
      barrierHeight: parseFloat(barrier.toFixed(2)),
      probability: parseFloat(probability.toFixed(6)),
    });
  }
  
  return result;
};

// Linear interpolation helper
const interpolateProbability = (
  data: { barrier: number; probability: number }[],
  barrier: number
): number => {
  if (barrier <= data[0].barrier) return data[0].probability;
  if (barrier >= data[data.length - 1].barrier) return data[data.length - 1].probability;
  
  for (let i = 0; i < data.length - 1; i++) {
    const p1 = data[i];
    const p2 = data[i + 1];
    
    if (barrier >= p1.barrier && barrier <= p2.barrier) {
      const t = (barrier - p1.barrier) / (p2.barrier - p1.barrier);
      return p1.probability + t * (p2.probability - p1.probability);
    }
  }
  
  return data[data.length - 1].probability;
};

// Infer Sustainability (Average of materials for hybrids)
export const inferSustainability = (materials: Material[]): SustainabilityMetrics => {
  if (materials.length === 0) {
    return { toxicity: 0, waterUsage: 0, energyConsumption: 0, recyclability: 0 };
  }
  
  const sums = materials.reduce((acc, mat) => ({
    toxicity: acc.toxicity + mat.sustainability.toxicity,
    waterUsage: acc.waterUsage + mat.sustainability.waterUsage,
    energyConsumption: acc.energyConsumption + mat.sustainability.energyConsumption,
    recyclability: acc.recyclability + mat.sustainability.recyclability,
  }), { toxicity: 0, waterUsage: 0, energyConsumption: 0, recyclability: 0 });

  const count = materials.length;
  return {
    toxicity: parseFloat((sums.toxicity / count).toFixed(2)),
    waterUsage: parseFloat((sums.waterUsage / count).toFixed(2)),
    energyConsumption: parseFloat((sums.energyConsumption / count).toFixed(2)),
    recyclability: parseFloat((sums.recyclability / count).toFixed(2)),
  };
};

// Main simulation function
export const runSimulation = (material: Material): SimulationResult => {
  const energyLevels = calculateEnergyLevels(material);
  const fermiLevel = getFermiLevel(material);
  const tunnelingData = calculateTunneling(material);
  
  const sustainabilityLabels = {
    toxicity: getSustainabilityLabel(material.sustainability.toxicity),
    waterUsage: getSustainabilityLabel(material.sustainability.waterUsage),
    energyConsumption: getSustainabilityLabel(material.sustainability.energyConsumption),
    recyclability: getSustainabilityLabel(material.sustainability.recyclability),
  };

  return {
    energyLevels,
    fermiLevel,
    tunnelingData,
    sustainabilityScore: material.sustainability,
    sustainabilityLabels,
  };
};
