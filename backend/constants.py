"""
Physical constants and material data for quantum simulations.

Data calibrated to produce realistic, bounded values:
- Graphene: E_max ≤ 1 eV
- MoS₂/WS₂: E_max ≤ 3 eV  
- h-BN: E_max ≤ 6 eV
"""

# Physical Constants (SI units) - CODATA 2018
PLANCK_CONSTANT = 6.62607015e-34  # J⋅s (exact)
HBAR = 1.054571817e-34  # Reduced Planck constant ℏ = h/2π (J⋅s)
ELECTRON_MASS = 9.1093837015e-31  # kg
EV_TO_JOULES = 1.602176634e-19  # eV to Joules (exact)
NM_TO_METERS = 1e-9  # nm to meters

# ============================================================
# CALIBRATED QUANTUM STATE DATA (eV)
# These are pre-computed realistic values for each material
# ============================================================

QUANTUM_STATES_DATA = {
    "graphene": {
        "energies_eV": [0.05, 0.12, 0.22, 0.35, 0.55],
        "fermi_level_eV": 0.30,
        "e_max": 1.0,  # Safety limit
    },
    "mos2": {
        "energies_eV": [0.25, 0.55, 0.95, 1.35, 1.75],
        "fermi_level_eV": 1.1,
        "e_max": 3.0,
    },
    "hbn": {
        "energies_eV": [1.20, 2.10, 3.20, 4.40, 5.80],
        "fermi_level_eV": 3.0,
        "e_max": 6.0,
    },
    "ws2": {
        "energies_eV": [0.30, 0.65, 1.10, 1.55, 2.00],
        "fermi_level_eV": 1.2,
        "e_max": 3.0,
    },
}

# ============================================================
# CALIBRATED TUNNELING DATA
# Barrier (eV) -> Probability mapping
# ============================================================

TUNNELING_DATA = {
    "graphene": [
        {"barrier_eV": 0.3, "probability": 0.08},
        {"barrier_eV": 0.5, "probability": 0.03},
        {"barrier_eV": 0.7, "probability": 0.012},
        {"barrier_eV": 1.0, "probability": 0.004},
        {"barrier_eV": 1.5, "probability": 0.0005},
        {"barrier_eV": 2.0, "probability": 0.0001},
    ],
    "mos2": [
        {"barrier_eV": 0.3, "probability": 0.03},
        {"barrier_eV": 0.5, "probability": 0.012},
        {"barrier_eV": 0.7, "probability": 0.005},
        {"barrier_eV": 1.0, "probability": 0.0015},
        {"barrier_eV": 1.5, "probability": 0.0004},
        {"barrier_eV": 2.0, "probability": 0.0001},
    ],
    "hbn": [
        {"barrier_eV": 0.5, "probability": 0.008},
        {"barrier_eV": 1.0, "probability": 0.002},
        {"barrier_eV": 1.5, "probability": 0.0005},
        {"barrier_eV": 2.0, "probability": 0.0001},
        {"barrier_eV": 2.5, "probability": 0.00002},
        {"barrier_eV": 3.0, "probability": 0.000005},
    ],
    "ws2": [
        {"barrier_eV": 0.3, "probability": 0.025},
        {"barrier_eV": 0.5, "probability": 0.010},
        {"barrier_eV": 0.7, "probability": 0.004},
        {"barrier_eV": 1.0, "probability": 0.001},
        {"barrier_eV": 1.5, "probability": 0.0003},
        {"barrier_eV": 2.0, "probability": 0.00008},
    ],
}

# ============================================================
# CALIBRATED IMPACT/ECO METRICS (0-1 scale, will be converted to 0-100)
# ============================================================

IMPACT_DATA = {
    "graphene": {
        "toxicity": 0.15,
        "water_usage": 0.25,
        "energy_intensity": 0.65,
        "recyclability": 0.85,
    },
    "mos2": {
        "toxicity": 0.35,
        "water_usage": 0.40,
        "energy_intensity": 0.70,
        "recyclability": 0.60,
    },
    "hbn": {
        "toxicity": 0.20,
        "water_usage": 0.30,
        "energy_intensity": 0.60,
        "recyclability": 0.70,
    },
    "ws2": {
        "toxicity": 0.45,
        "water_usage": 0.45,
        "energy_intensity": 0.75,
        "recyclability": 0.55,
    },
}

# ============================================================
# MATERIAL METADATA
# ============================================================

MATERIAL_METADATA = {
    "graphene": {
        "name": "Graphene",
        "bandgap_ev": 0.0,  # Zero-gap semimetal
        "lattice_nm": 0.246,
    },
    "mos2": {
        "name": "Molybdenum Disulfide (MoS₂)",
        "bandgap_ev": 1.85,
        "lattice_nm": 0.316,
    },
    "hbn": {
        "name": "Hexagonal Boron Nitride (h-BN)",
        "bandgap_ev": 5.97,  # Wide-bandgap insulator
        "lattice_nm": 0.250,
    },
    "ws2": {
        "name": "Tungsten Disulfide (WS₂)",
        "bandgap_ev": 2.02,
        "lattice_nm": 0.315,
    },
}

# Effective mass ratios (for reference/display)
EFFECTIVE_MASS_RATIO = {
    "graphene": 0.012,
    "mos2": 0.47,
    "hbn": 0.26,
    "ws2": 0.34,
    "default": 0.5,
}

# Substrate barrier heights (eV)
SUBSTRATE_BARRIERS = {
    "SiO2": 3.2,
    "Al2O3": 3.5,
    "HfO2": 2.0,
    "vacuum": 4.5,
    "default": 3.0,
}
