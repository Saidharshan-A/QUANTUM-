"""
Quantum Material Analysis Backend API

FastAPI server providing physics-based calculations for:
- Quantum confinement energy (particle-in-a-box model)
- Tunneling probability (WKB approximation)
- Sustainability/eco-impact metrics
- Cortex AI analysis (deterministic, calculation-based)
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional

from models import (
    QuantumStatesResponse, QuantumState,
    TunnelingResponse, TunnelingPoint,
    ImpactResponse, ImpactMetrics,
    AnalysisRequest, CortexAnalysisResponse,
    SimulationRequest, FullSimulationResponse
)
from physics import (
    calculate_quantum_states,
    calculate_tunneling_probability,
    calculate_impact_metrics,
    run_full_simulation
)
from cortex import run_cortex_analysis
from logger import log_analysis, log_simulation, log_error
from constants import MATERIAL_METADATA

app = FastAPI(
    title="Quantum Material Analysis API",
    description="Physics-based backend for quantum material simulations",
    version="1.0.0"
)

# CORS configuration for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure appropriately for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "online",
        "service": "Quantum Material Analysis API",
        "version": "1.0.0"
    }


@app.get("/materials")
async def list_materials():
    """List all available materials with their properties."""
    return {
        "materials": [
            {
                "id": mid,
                "name": data["name"],
                "bandgap_ev": data["bandgap_ev"],
                "lattice_nm": data["lattice_nm"]
            }
            for mid, data in MATERIAL_METADATA.items()
        ]
    }


@app.get("/quantum-states/{material_id}", response_model=QuantumStatesResponse)
async def get_quantum_states(
    material_id: str,
    confinement_nm: Optional[float] = None
):
    """
    Calculate quantum confinement energy levels.
    
    Uses particle-in-a-box model: E_n = n²h² / (8mL²)
    
    Args:
        material_id: Material identifier
        confinement_nm: Confinement length in nm (defaults to lattice constant)
    """
    try:
        # Get confinement length
        if confinement_nm is None:
            if material_id in MATERIAL_METADATA:
                confinement_nm = MATERIAL_METADATA[material_id]["lattice_nm"]
            else:
                confinement_nm = 0.3  # Default
        
        quantum_states, fermi_level = calculate_quantum_states(
            confinement_nm, material_id
        )
        
        return QuantumStatesResponse(
            quantum_states=[QuantumState(**s) for s in quantum_states],
            fermi_level_meV=fermi_level
        )
    except Exception as e:
        log_error("quantum-states", str(e))
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/tunneling/{material_id}", response_model=TunnelingResponse)
async def get_tunneling(
    material_id: str,
    barrier_ev: Optional[float] = None,
    width_nm: float = 1.0
):
    """
    Calculate tunneling probability curve.
    
    Uses WKB approximation: T(E) = exp(-2κa)
    
    Args:
        material_id: Material identifier
        barrier_ev: Barrier height in eV (defaults to bandgap + 1)
        width_nm: Barrier width in nm
    """
    try:
        # Get barrier height
        if barrier_ev is None:
            if material_id in MATERIAL_METADATA:
                barrier_ev = MATERIAL_METADATA[material_id]["bandgap_ev"] + 1.5
            else:
                barrier_ev = 2.5
        
        tunneling_curve = calculate_tunneling_probability(
            barrier_ev, width_nm, material_id
        )
        
        return TunnelingResponse(
            tunneling_curve=[TunnelingPoint(**p) for p in tunneling_curve]
        )
    except Exception as e:
        log_error("tunneling", str(e))
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/impact/{material_id}", response_model=ImpactResponse)
async def get_impact(material_id: str):
    """
    Get sustainability/eco-impact metrics for a material.
    
    Returns normalized 0-100 scale values for:
    - Toxicity (lower = better)
    - Water usage (lower = better)
    - Energy intensity (lower = better)
    - Recyclability (higher = better)
    """
    try:
        impact = calculate_impact_metrics(material_id)
        return ImpactResponse(impact=ImpactMetrics(**impact))
    except Exception as e:
        log_error("impact", str(e))
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/analyze", response_model=CortexAnalysisResponse)
async def run_analysis(request: AnalysisRequest):
    """
    Execute Cortex AI analysis.
    
    This is the main endpoint for the "Execute Analysis" button.
    All outputs are derived from actual physics calculations.
    
    Input:
        - material: Material ID (e.g., 'mos2', 'graphene')
        - thickness_nm: Material thickness in nanometers
        - substrate: Substrate material (default: SiO2)
    
    Output:
        - summary: Physics-based analysis summary
        - assumptions: List of model assumptions
        - confidence_score: Model confidence (0-1)
        - quantum_states: Calculated energy levels
        - tunneling_curve: Tunneling probability data
        - impact: Sustainability metrics
    """
    try:
        result = run_cortex_analysis(
            material_id=request.material.lower(),
            thickness_nm=request.thickness_nm,
            substrate=request.substrate or "SiO2"
        )
        
        # Log the analysis
        log_analysis(
            material=request.material,
            thickness_nm=request.thickness_nm,
            substrate=request.substrate or "SiO2",
            confidence=result["confidence_score"]
        )
        
        return CortexAnalysisResponse(
            summary=result["summary"],
            assumptions=result["assumptions"],
            confidence_score=result["confidence_score"],
            quantum_states=[QuantumState(**s) for s in result["quantum_states"]],
            tunneling_curve=[TunnelingPoint(**p) for p in result["tunneling_curve"]],
            impact=ImpactMetrics(**result["impact"])
        )
    except Exception as e:
        log_error("analyze", str(e))
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/simulate", response_model=FullSimulationResponse)
async def run_simulation_endpoint(request: SimulationRequest):
    """
    Run full physics simulation with custom parameters.
    
    For advanced users who want to specify exact parameters.
    """
    try:
        result = run_full_simulation(
            material_id=request.material_id.lower(),
            confinement_length_nm=request.lattice_constant_nm,
            barrier_height_ev=request.bandgap_ev + 1.5,
            barrier_width_nm=request.thickness_nm or 1.0
        )
        
        log_simulation(
            material=request.material_id,
            confinement_nm=request.lattice_constant_nm,
            barrier_ev=request.bandgap_ev + 1.5,
            n_states=len(result["quantum_states"])
        )
        
        return FullSimulationResponse(
            quantum_states=[QuantumState(**s) for s in result["quantum_states"]],
            fermi_level_meV=result["fermi_level_meV"],
            tunneling_curve=[TunnelingPoint(**p) for p in result["tunneling_curve"]],
            impact=ImpactMetrics(**result["impact"])
        )
    except Exception as e:
        log_error("simulate", str(e))
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
