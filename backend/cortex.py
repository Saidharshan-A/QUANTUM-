"""
Cortex AI Analysis Module

Generates deterministic, physics-based analysis summaries.
NO random text, NO hallucinations - all outputs derived from calculations.
"""

from typing import List, Tuple
from physics import (
    calculate_quantum_states,
    calculate_tunneling_probability,
    calculate_impact_metrics,
    run_full_simulation
)
from constants import MATERIAL_METADATA, EFFECTIVE_MASS_RATIO, SUBSTRATE_BARRIERS


def analyze_confinement_behavior(quantum_states: List[dict], material_id: str) -> str:
    """Analyze quantum confinement from calculated energy levels."""
    if not quantum_states:
        return "Insufficient data for confinement analysis."
    
    e1 = quantum_states[0]["energy_meV"]
    e5 = quantum_states[-1]["energy_meV"] if len(quantum_states) >= 5 else quantum_states[-1]["energy_meV"]
    ratio = e5 / e1 if e1 > 0 else 25  # n²=25 for n=5
    
    # Verify n² scaling
    expected_ratio = 25  # (5/1)² = 25
    scaling_accuracy = abs(ratio - expected_ratio) / expected_ratio
    
    if scaling_accuracy < 0.01:
        scaling_desc = "ideal quadratic (n²)"
    elif scaling_accuracy < 0.1:
        scaling_desc = "near-quadratic"
    else:
        scaling_desc = "modified"
    
    # Confinement strength assessment
    if e1 > 500:
        strength = "strong"
    elif e1 > 100:
        strength = "moderate"
    else:
        strength = "weak"
    
    return f"{strength} quantum confinement with {scaling_desc} energy scaling (E₁={e1:.1f} meV, E₅={e5:.1f} meV)"


def analyze_tunneling_feasibility(tunneling_curve: List[dict]) -> str:
    """Analyze tunneling behavior from calculated probabilities."""
    if not tunneling_curve or len(tunneling_curve) < 2:
        return "Insufficient tunneling data."
    
    p_low = tunneling_curve[0]["probability"]
    p_high = tunneling_curve[-1]["probability"]
    e_low = tunneling_curve[0]["energy_eV"]
    e_high = tunneling_curve[-1]["energy_eV"]
    
    # Find energy where probability drops below 1%
    threshold_energy = None
    for point in tunneling_curve:
        if point["probability"] < 0.01:
            threshold_energy = point["energy_eV"]
            break
    
    # Decay rate analysis
    if p_low > 0 and p_high > 0:
        decay_orders = -1 * (p_high / p_low) if p_low > p_high else 0
    else:
        decay_orders = 0
    
    if threshold_energy:
        feasibility = f"Tunneling suppressed beyond {threshold_energy:.2f} eV"
    elif p_high > 0.1:
        feasibility = "High tunneling probability maintained across energy range"
    else:
        feasibility = "Exponential decay observed with effective barrier control"
    
    return feasibility


def analyze_sustainability(impact: dict) -> str:
    """Generate sustainability assessment from impact metrics."""
    tox = impact["toxicity"]
    h2o = impact["water_usage"]
    nrg = impact["energy_intensity"]
    rcy = impact["recyclability"]
    
    # Overall score (lower tox/h2o/nrg better, higher rcy better)
    score = (100 - tox + 100 - h2o + 100 - nrg + rcy) / 4
    
    concerns = []
    positives = []
    
    if tox > 50:
        concerns.append("elevated toxicity")
    elif tox < 20:
        positives.append("low toxicity")
    
    if nrg > 60:
        concerns.append("high energy intensity")
    elif nrg < 30:
        positives.append("low energy footprint")
    
    if rcy > 70:
        positives.append("high recyclability")
    elif rcy < 40:
        concerns.append("limited recyclability")
    
    if h2o > 50:
        concerns.append("significant water usage")
    
    if score >= 70:
        rating = "favorable"
    elif score >= 50:
        rating = "moderate"
    else:
        rating = "concerning"
    
    summary_parts = [f"Sustainability profile: {rating}"]
    if positives:
        summary_parts.append(f"Strengths: {', '.join(positives)}")
    if concerns:
        summary_parts.append(f"Concerns: {', '.join(concerns)}")
    
    return ". ".join(summary_parts)


def calculate_confidence(
    material_id: str,
    thickness_nm: float,
    quantum_states: List[dict]
) -> float:
    """
    Calculate confidence score based on model applicability.
    
    Factors:
    - Known material vs unknown
    - Thickness in valid quantum regime
    - Energy levels in reasonable range
    """
    confidence = 0.5  # Base confidence
    
    # Known material bonus
    if material_id in MATERIAL_METADATA:
        confidence += 0.2
    
    # Thickness in quantum regime (0.3-10 nm typical)
    if 0.3 <= thickness_nm <= 10:
        confidence += 0.15
    elif thickness_nm > 10:
        confidence -= 0.1  # Classical regime
    
    # Energy levels sanity check
    if quantum_states:
        e1 = quantum_states[0]["energy_meV"]
        if 1 < e1 < 10000:  # Reasonable meV range
            confidence += 0.1
    
    # Effective mass known
    if material_id in EFFECTIVE_MASS_RATIO:
        confidence += 0.05
    
    return round(min(0.95, max(0.3, confidence)), 2)


def generate_assumptions(material_id: str, thickness_nm: float) -> List[str]:
    """Generate list of model assumptions based on analysis parameters."""
    assumptions = [
        "Effective mass approximation used",
        "Room temperature conditions (T=300K)",
        "Ideal crystal lattice assumed"
    ]
    
    if thickness_nm < 1:
        assumptions.append("Monolayer approximation applied")
    elif thickness_nm < 5:
        assumptions.append("Few-layer quantum well model")
    else:
        assumptions.append("Bulk-like confinement regime")
    
    if material_id in MATERIAL_METADATA:
        mat = MATERIAL_METADATA[material_id]
        if mat["bandgap_ev"] == 0:
            assumptions.append("Zero-gap semimetal treatment")
        elif mat["bandgap_ev"] > 3:
            assumptions.append("Wide-bandgap insulator model")
    
    assumptions.append("Rectangular barrier potential assumed for tunneling")
    
    return assumptions


def run_cortex_analysis(
    material_id: str,
    thickness_nm: float,
    substrate: str = "SiO2"
) -> dict:
    """
    Execute full Cortex AI analysis.
    
    This is the main entry point for the "Execute Analysis" button.
    All outputs are derived from actual calculations - no random text.
    
    Args:
        material_id: Material identifier (e.g., 'mos2', 'graphene')
        thickness_nm: Material thickness in nanometers
        substrate: Substrate material (affects barrier height estimation)
    
    Returns:
        Complete analysis response with summary, assumptions, confidence,
        and all calculated data.
    """
    # Get material properties
    if material_id in MATERIAL_METADATA:
        mat = MATERIAL_METADATA[material_id]
        bandgap = mat["bandgap_ev"]
        lattice = mat["lattice_nm"]
        material_name = mat["name"]
    else:
        # Unknown material - use conservative defaults
        bandgap = 1.5
        lattice = 0.3
        material_name = material_id.upper()
    
    # Use thickness as confinement length
    confinement_length = thickness_nm if thickness_nm > 0.1 else lattice
    
    # Get barrier height from constants (literature values)
    barrier_height = SUBSTRATE_BARRIERS.get(substrate, SUBSTRATE_BARRIERS["default"])
    
    # Run physics calculations
    quantum_states, fermi_level = calculate_quantum_states(
        confinement_length, material_id
    )
    
    # Barrier width for tunneling: use lattice constant or thin barrier approximation
    # Realistic tunneling barriers are typically 0.3-1nm
    barrier_width = min(lattice * 2, 1.0)  # Cap at 1nm for observable tunneling
    
    tunneling_curve = calculate_tunneling_probability(
        barrier_height, barrier_width, material_id
    )
    
    impact = calculate_impact_metrics(material_id)
    
    # Generate analysis components
    confinement_analysis = analyze_confinement_behavior(quantum_states, material_id)
    tunneling_analysis = analyze_tunneling_feasibility(tunneling_curve)
    sustainability_analysis = analyze_sustainability(impact)
    
    # Calculate confidence
    confidence = calculate_confidence(material_id, thickness_nm, quantum_states)
    
    # Generate assumptions
    assumptions = generate_assumptions(material_id, thickness_nm)
    
    # Compose summary
    summary = (
        f"{material_name} at {thickness_nm} nm shows {confinement_analysis}. "
        f"{tunneling_analysis}. {sustainability_analysis}."
    )
    
    return {
        "summary": summary,
        "assumptions": assumptions,
        "confidence_score": confidence,
        "quantum_states": quantum_states,
        "fermi_level_meV": fermi_level,
        "tunneling_curve": tunneling_curve,
        "impact": impact
    }
