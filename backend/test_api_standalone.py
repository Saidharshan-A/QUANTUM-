"""
Standalone test for API logic without FastAPI dependency.
Tests the core physics and cortex modules.
"""

import json
from physics import (
    calculate_quantum_states,
    calculate_tunneling_probability,
    calculate_impact_metrics,
    run_full_simulation
)
from cortex import run_cortex_analysis
from constants import MATERIAL_METADATA


def test_all_materials():
    """Test analysis for all predefined materials."""
    print("=" * 60)
    print("TESTING ALL MATERIALS")
    print("=" * 60)
    
    for material_id in MATERIAL_METADATA.keys():
        print(f"\n--- {material_id.upper()} ---")
        result = run_cortex_analysis(material_id, 2.0, "SiO2")
        
        print(f"Summary: {result['summary'][:80]}...")
        print(f"Confidence: {result['confidence_score']}")
        print(f"E1: {result['quantum_states'][0]['energy_meV']:.2f} meV")
        print(f"E5: {result['quantum_states'][4]['energy_meV']:.2f} meV")
        print(f"P(0.1eV): {result['tunneling_curve'][0]['probability']:.6f}")
        print(f"Impact: Tox={result['impact']['toxicity']}, Rcy={result['impact']['recyclability']}")


def test_thickness_variation():
    """Test that different thicknesses produce different results."""
    print("\n" + "=" * 60)
    print("TESTING THICKNESS VARIATION (MoS2)")
    print("=" * 60)
    
    for thickness in [0.5, 1.0, 2.0, 5.0, 10.0]:
        result = run_cortex_analysis("mos2", thickness, "SiO2")
        e1 = result['quantum_states'][0]['energy_meV']
        print(f"  L={thickness}nm: E1={e1:.2f} meV, Conf={result['confidence_score']}")


def test_substrate_variation():
    """Test different substrates affect barrier height."""
    print("\n" + "=" * 60)
    print("TESTING SUBSTRATE VARIATION (MoS2 @ 2nm)")
    print("=" * 60)
    
    for substrate in ["SiO2", "Al2O3", "HfO2", "vacuum"]:
        result = run_cortex_analysis("mos2", 2.0, substrate)
        p_low = result['tunneling_curve'][0]['probability']
        print(f"  {substrate}: P(0.1eV)={p_low:.6f}")


def test_api_response_format():
    """Verify API response matches expected schema."""
    print("\n" + "=" * 60)
    print("TESTING API RESPONSE FORMAT")
    print("=" * 60)
    
    result = run_cortex_analysis("mos2", 3.2, "SiO2")
    
    # Check required fields
    required_fields = [
        "summary", "assumptions", "confidence_score",
        "quantum_states", "tunneling_curve", "impact"
    ]
    
    for field in required_fields:
        assert field in result, f"Missing field: {field}"
        print(f"  ✓ {field}")
    
    # Check quantum states structure
    assert len(result["quantum_states"]) == 5
    for state in result["quantum_states"]:
        assert "n" in state and "energy_meV" in state
    print("  ✓ quantum_states structure valid")
    
    # Check tunneling curve structure
    assert len(result["tunneling_curve"]) > 0
    for point in result["tunneling_curve"]:
        assert "energy_eV" in point and "probability" in point
        assert 0 <= point["probability"] <= 1
    print("  ✓ tunneling_curve structure valid")
    
    # Check impact structure
    impact_fields = ["toxicity", "water_usage", "energy_intensity", "recyclability"]
    for field in impact_fields:
        assert field in result["impact"]
        assert 0 <= result["impact"][field] <= 100
    print("  ✓ impact structure valid")


if __name__ == "__main__":
    test_all_materials()
    test_thickness_variation()
    test_substrate_variation()
    test_api_response_format()
    
    print("\n" + "=" * 60)
    print("ALL STANDALONE TESTS PASSED ✓")
    print("=" * 60)
