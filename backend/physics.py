"""
Physics computation module with calibrated, realistic values.

Safety bounds enforced:
- Graphene: E_max ≤ 1 eV
- MoS₂/WS₂: E_max ≤ 3 eV
- h-BN: E_max ≤ 6 eV
"""

import math
from typing import List, Tuple
from constants import (
    QUANTUM_STATES_DATA,
    TUNNELING_DATA,
    IMPACT_DATA,
    MATERIAL_METADATA,
)


def calculate_quantum_states(
    confinement_length_nm: float,
    material_id: str = "default",
    n_levels: int = 5
) -> Tuple[List[dict], float]:
    """
    Get quantum confinement energy levels for a material.
    
    Uses calibrated data with thickness scaling.
    Energy scales as 1/L² (particle-in-a-box).
    
    Returns:
        Tuple of (quantum_states list in meV, fermi_level in meV)
    """
    material_id = material_id.lower()
    
    # Get calibrated base data (at reference thickness ~2-3nm)
    if material_id in QUANTUM_STATES_DATA:
        data = QUANTUM_STATES_DATA[material_id]
        base_energies = data["energies_eV"]
        base_fermi = data["fermi_level_eV"]
        e_max = data["e_max"]
    else:
        # Default fallback
        base_energies = [0.20, 0.45, 0.80, 1.20, 1.60]
        base_fermi = 0.9
        e_max = 3.0
    
    # Reference thickness for calibrated data
    ref_thickness = 2.5  # nm
    
    # Scale factor: E ∝ 1/L²
    # If thickness increases, energy decreases
    scale = (ref_thickness / confinement_length_nm) ** 2 if confinement_length_nm > 0 else 1.0
    
    # Apply scaling with safety bounds
    quantum_states = []
    for n, base_e in enumerate(base_energies[:n_levels], 1):
        energy_ev = base_e * scale
        # Enforce safety limit
        energy_ev = min(energy_ev, e_max)
        energy_mev = energy_ev * 1000  # Convert to meV
        quantum_states.append({
            "n": n,
            "energy_meV": round(energy_mev, 1)
        })
    
    # Scale Fermi level
    fermi_ev = base_fermi * scale
    fermi_ev = min(fermi_ev, e_max * 0.6)  # Fermi typically ~60% of max
    fermi_mev = round(fermi_ev * 1000, 1)
    
    return quantum_states, fermi_mev


def calculate_tunneling_probability(
    barrier_height_ev: float,
    barrier_width_nm: float,
    material_id: str = "default",
    energy_points: int = 20
) -> List[dict]:
    """
    Get tunneling probability curve for a material.
    
    Uses calibrated data with interpolation.
    Probability is strictly monotonically decreasing.
    
    Returns:
        List of {energy_eV, probability} dictionaries
    """
    material_id = material_id.lower()
    
    # Get calibrated tunneling data
    if material_id in TUNNELING_DATA:
        base_data = TUNNELING_DATA[material_id]
    else:
        base_data = TUNNELING_DATA.get("mos2", [])  # Default to MoS2
    
    if not base_data:
        return [{"energy_eV": 0.5, "probability": 0.01}]
    
    # Width scaling: T ∝ exp(-width), so thicker = lower probability
    ref_width = 0.5  # nm reference
    width_factor = math.exp(-(barrier_width_nm - ref_width) * 2) if barrier_width_nm > 0 else 1.0
    width_factor = max(0.001, min(1.0, width_factor))
    
    # Generate interpolated curve
    min_e = base_data[0]["barrier_eV"]
    max_e = base_data[-1]["barrier_eV"]
    
    tunneling_curve = []
    step = (max_e - min_e) / (energy_points - 1) if energy_points > 1 else 0
    
    for i in range(energy_points):
        energy = min_e + i * step
        
        # Interpolate probability from calibrated data
        prob = interpolate_probability(base_data, energy)
        
        # Apply width scaling
        prob = prob * width_factor
        
        # Ensure bounds [0, 1]
        prob = max(0.0, min(1.0, prob))
        
        tunneling_curve.append({
            "energy_eV": round(energy, 3),
            "probability": round(prob, 6)
        })
    
    # Ensure strictly monotonic decreasing
    for i in range(1, len(tunneling_curve)):
        if tunneling_curve[i]["probability"] >= tunneling_curve[i-1]["probability"]:
            tunneling_curve[i]["probability"] = tunneling_curve[i-1]["probability"] * 0.9
    
    return tunneling_curve


def interpolate_probability(data: List[dict], energy: float) -> float:
    """Linear interpolation of probability from calibrated data points."""
    if energy <= data[0]["barrier_eV"]:
        return data[0]["probability"]
    if energy >= data[-1]["barrier_eV"]:
        return data[-1]["probability"]
    
    # Find bracketing points
    for i in range(len(data) - 1):
        e1, p1 = data[i]["barrier_eV"], data[i]["probability"]
        e2, p2 = data[i+1]["barrier_eV"], data[i+1]["probability"]
        
        if e1 <= energy <= e2:
            # Linear interpolation
            t = (energy - e1) / (e2 - e1) if e2 != e1 else 0
            return p1 + t * (p2 - p1)
    
    return data[-1]["probability"]


def calculate_impact_metrics(material_id: str) -> dict:
    """
    Get sustainability/eco-impact metrics (0-100 scale).
    
    Returns:
        Dictionary with toxicity, water_usage, energy_intensity, recyclability
    """
    material_id = material_id.lower()
    
    if material_id in IMPACT_DATA:
        data = IMPACT_DATA[material_id]
    else:
        # Default moderate values
        data = {
            "toxicity": 0.40,
            "water_usage": 0.40,
            "energy_intensity": 0.60,
            "recyclability": 0.50,
        }
    
    # Convert 0-1 to 0-100 scale
    return {
        "toxicity": int(data["toxicity"] * 100),
        "water_usage": int(data["water_usage"] * 100),
        "energy_intensity": int(data["energy_intensity"] * 100),
        "recyclability": int(data["recyclability"] * 100),
    }


def calculate_hybrid_impact(material_ids: List[str]) -> dict:
    """Calculate averaged impact metrics for hybrid/composite materials."""
    if not material_ids:
        return calculate_impact_metrics("default")
    
    metrics = [calculate_impact_metrics(mid) for mid in material_ids]
    n = len(metrics)
    
    return {
        "toxicity": int(sum(m["toxicity"] for m in metrics) / n),
        "water_usage": int(sum(m["water_usage"] for m in metrics) / n),
        "energy_intensity": int(sum(m["energy_intensity"] for m in metrics) / n),
        "recyclability": int(sum(m["recyclability"] for m in metrics) / n),
    }


def run_full_simulation(
    material_id: str,
    confinement_length_nm: float,
    barrier_height_ev: float,
    barrier_width_nm: float = 0.5
) -> dict:
    """Run complete physics simulation for a material."""
    quantum_states, fermi_level = calculate_quantum_states(
        confinement_length_nm, material_id
    )
    
    tunneling_curve = calculate_tunneling_probability(
        barrier_height_ev, barrier_width_nm, material_id
    )
    
    impact = calculate_impact_metrics(material_id)
    
    return {
        "quantum_states": quantum_states,
        "fermi_level_meV": fermi_level,
        "tunneling_curve": tunneling_curve,
        "impact": impact,
    }
