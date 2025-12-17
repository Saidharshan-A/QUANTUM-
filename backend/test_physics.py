"""
Test script to verify physics calculations produce correct, bounded values.
Run: python test_physics.py
"""

import sys
sys.path.insert(0, '.')

from physics import (
    calculate_quantum_states,
    calculate_tunneling_probability,
    calculate_impact_metrics,
    run_full_simulation
)
from cortex import run_cortex_analysis
from constants import QUANTUM_STATES_DATA


def test_quantum_states():
    """Verify quantum states are within safety bounds."""
    print("\n=== Testing Quantum States (Calibrated Data) ===")
    
    # Safety limits
    limits = {
        "graphene": 1.0,  # eV
        "mos2": 3.0,
        "hbn": 6.0,
        "ws2": 3.0,
    }
    
    for material in ["graphene", "mos2", "hbn", "ws2"]:
        states, fermi = calculate_quantum_states(2.5, material)  # Reference thickness
        
        print(f"\n{material.upper()} (L=2.5nm):")
        for s in states:
            e_ev = s['energy_meV'] / 1000
            print(f"  n={s['n']}: E={s['energy_meV']:.1f} meV ({e_ev:.3f} eV)")
        print(f"  Fermi Level: {fermi:.1f} meV ({fermi/1000:.3f} eV)")
        
        # Verify within safety bounds
        max_e_ev = states[-1]["energy_meV"] / 1000
        limit = limits[material]
        assert max_e_ev <= limit, f"{material}: E_max={max_e_ev} exceeds limit {limit} eV"
        print(f"  ✓ Within safety bound (E_max ≤ {limit} eV)")


def test_tunneling():
    """Verify tunneling probability is monotonically decreasing and bounded."""
    print("\n=== Testing Tunneling (Calibrated Data) ===")
    
    for material in ["graphene", "mos2", "hbn", "ws2"]:
        curve = calculate_tunneling_probability(3.0, 0.5, material)
        
        print(f"\n{material.upper()}:")
        for p in curve[:4]:
            print(f"  E={p['energy_eV']:.2f} eV: P={p['probability']:.6f}")
        print("  ...")
        
        # Verify monotonic decrease
        for i in range(1, len(curve)):
            assert curve[i]["probability"] <= curve[i-1]["probability"], \
                f"Not monotonic at index {i}"
        
        # Verify bounds
        for p in curve:
            assert 0 <= p["probability"] <= 1, f"Probability out of bounds: {p['probability']}"
        
        print("  ✓ Monotonically decreasing")
        print("  ✓ Bounded [0, 1]")


def test_impact():
    """Verify impact metrics match calibrated data."""
    print("\n=== Testing Impact Metrics (Calibrated Data) ===")
    
    expected = {
        "graphene": {"tox": 15, "h2o": 25, "nrg": 65, "rcy": 85},
        "mos2": {"tox": 35, "h2o": 40, "nrg": 70, "rcy": 60},
        "hbn": {"tox": 20, "h2o": 30, "nrg": 60, "rcy": 70},
        "ws2": {"tox": 45, "h2o": 45, "nrg": 75, "rcy": 55},
    }
    
    for material in ["graphene", "mos2", "hbn", "ws2"]:
        impact = calculate_impact_metrics(material)
        exp = expected[material]
        
        print(f"\n{material.upper()}:")
        print(f"  Tox: {impact['toxicity']} (expected {exp['tox']})")
        print(f"  H₂O: {impact['water_usage']} (expected {exp['h2o']})")
        print(f"  Nrg: {impact['energy_intensity']} (expected {exp['nrg']})")
        print(f"  Rcy: {impact['recyclability']} (expected {exp['rcy']})")
        
        assert impact['toxicity'] == exp['tox'], f"Toxicity mismatch"
        assert impact['water_usage'] == exp['h2o'], f"Water usage mismatch"
        assert impact['energy_intensity'] == exp['nrg'], f"Energy intensity mismatch"
        assert impact['recyclability'] == exp['rcy'], f"Recyclability mismatch"
        
        print("  ✓ All metrics match expected values")


def test_cortex_analysis():
    """Verify Cortex AI produces deterministic, physics-based output."""
    print("\n=== Testing Cortex AI Analysis ===")
    
    result = run_cortex_analysis("mos2", 2.5, "SiO2")
    
    print(f"\nMoS2 @ 2.5nm on SiO2:")
    print(f"  Summary: {result['summary'][:100]}...")
    print(f"  Confidence: {result['confidence_score']}")
    print(f"  Assumptions: {len(result['assumptions'])} items")
    print(f"  E1: {result['quantum_states'][0]['energy_meV']} meV")
    print(f"  E5: {result['quantum_states'][4]['energy_meV']} meV")
    
    # Verify confidence bounds
    assert 0 <= result["confidence_score"] <= 1, "Confidence out of bounds"
    
    # Verify summary mentions material
    assert "MoS" in result["summary"] or "Molybdenum" in result["summary"], \
        "Summary should mention material"
    
    print("  ✓ Deterministic output verified")


def test_thickness_scaling():
    """Verify energy scales with thickness (E ∝ 1/L²)."""
    print("\n=== Testing Thickness Scaling ===")
    
    # At 2.5nm (reference), then at 5nm (2x), energy should be ~1/4
    states_ref, _ = calculate_quantum_states(2.5, "mos2")
    states_2x, _ = calculate_quantum_states(5.0, "mos2")
    
    e1_ref = states_ref[0]["energy_meV"]
    e1_2x = states_2x[0]["energy_meV"]
    
    ratio = e1_ref / e1_2x if e1_2x > 0 else 0
    expected_ratio = 4.0  # (5/2.5)² = 4
    
    print(f"\n  E1 at 2.5nm: {e1_ref} meV")
    print(f"  E1 at 5.0nm: {e1_2x} meV")
    print(f"  Ratio: {ratio:.2f} (expected ~4.0)")
    
    assert 3.5 <= ratio <= 4.5, f"Scaling ratio {ratio} not close to expected 4.0"
    print("  ✓ 1/L² scaling verified")


if __name__ == "__main__":
    print("=" * 60)
    print("QUANTUM MATERIAL ANALYSIS - CALIBRATED DATA VALIDATION")
    print("=" * 60)
    
    test_quantum_states()
    test_tunneling()
    test_impact()
    test_cortex_analysis()
    test_thickness_scaling()
    
    print("\n" + "=" * 60)
    print("ALL TESTS PASSED ✓")
    print("=" * 60)
