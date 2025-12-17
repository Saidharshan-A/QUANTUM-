import { Material } from './types';

export const PHYSICS_CONSTANTS = {
  h: 6.62607015e-34, // Planck constant (J⋅s)
  h_bar: 1.054571817e-34, // Reduced Planck constant (J⋅s)
  m_e: 9.1093837015e-31, // Electron mass (kg)
  eV_to_J: 1.602176634e-19, // eV to Joules conversion
  nm_to_m: 1e-9, // nm to meters
};

// Calibrated quantum state energies (eV) at reference thickness
// Safety bounds: Graphene ≤1eV, MoS₂/WS₂ ≤3eV, h-BN ≤6eV
export const QUANTUM_STATES_DATA: Record<string, { energies: number[]; fermiLevel: number }> = {
  graphene: {
    energies: [0.05, 0.12, 0.22, 0.35, 0.55],
    fermiLevel: 0.30,
  },
  mos2: {
    energies: [0.25, 0.55, 0.95, 1.35, 1.75],
    fermiLevel: 1.1,
  },
  hbn: {
    energies: [1.20, 2.10, 3.20, 4.40, 5.80],
    fermiLevel: 3.0,
  },
  ws2: {
    energies: [0.30, 0.65, 1.10, 1.55, 2.00],
    fermiLevel: 1.2,
  },
};

// Calibrated tunneling data: barrier (eV) -> probability
export const TUNNELING_DATA: Record<string, { barrier: number; probability: number }[]> = {
  graphene: [
    { barrier: 0.3, probability: 0.08 },
    { barrier: 0.5, probability: 0.03 },
    { barrier: 0.7, probability: 0.012 },
    { barrier: 1.0, probability: 0.004 },
    { barrier: 1.5, probability: 0.0005 },
    { barrier: 2.0, probability: 0.0001 },
  ],
  mos2: [
    { barrier: 0.3, probability: 0.03 },
    { barrier: 0.5, probability: 0.012 },
    { barrier: 0.7, probability: 0.005 },
    { barrier: 1.0, probability: 0.0015 },
    { barrier: 1.5, probability: 0.0004 },
    { barrier: 2.0, probability: 0.0001 },
  ],
  hbn: [
    { barrier: 0.5, probability: 0.008 },
    { barrier: 1.0, probability: 0.002 },
    { barrier: 1.5, probability: 0.0005 },
    { barrier: 2.0, probability: 0.0001 },
    { barrier: 2.5, probability: 0.00002 },
    { barrier: 3.0, probability: 0.000005 },
  ],
  ws2: [
    { barrier: 0.3, probability: 0.025 },
    { barrier: 0.5, probability: 0.010 },
    { barrier: 0.7, probability: 0.004 },
    { barrier: 1.0, probability: 0.001 },
    { barrier: 1.5, probability: 0.0003 },
    { barrier: 2.0, probability: 0.00008 },
  ],
};

// Calibrated material data with correct sustainability metrics (0-1 scale)
export const PREDEFINED_MATERIALS: Material[] = [
  {
    id: 'graphene',
    name: 'Graphene',
    bandgap: 0, // Zero bandgap semi-metal
    latticeConstant: 0.246, // nm
    sustainability: {
      toxicity: 0.15,
      waterUsage: 0.25,
      energyConsumption: 0.65,
      recyclability: 0.85,
    },
  },
  {
    id: 'mos2',
    name: 'Molybdenum Disulfide (MoS₂)',
    bandgap: 1.85, // eV
    latticeConstant: 0.316, // nm
    sustainability: {
      toxicity: 0.35,
      waterUsage: 0.40,
      energyConsumption: 0.70,
      recyclability: 0.60,
    },
  },
  {
    id: 'hbn',
    name: 'Hexagonal Boron Nitride (h-BN)',
    bandgap: 5.97, // eV (wide-bandgap insulator)
    latticeConstant: 0.250, // nm
    sustainability: {
      toxicity: 0.20,
      waterUsage: 0.30,
      energyConsumption: 0.60,
      recyclability: 0.70,
    },
  },
  {
    id: 'ws2',
    name: 'Tungsten Disulfide (WS₂)',
    bandgap: 2.02, // eV
    latticeConstant: 0.315, // nm
    sustainability: {
      toxicity: 0.45,
      waterUsage: 0.45,
      energyConsumption: 0.75,
      recyclability: 0.55,
    },
  }
];
