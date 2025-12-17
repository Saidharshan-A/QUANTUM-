"""Pydantic models for API request/response schemas."""

from pydantic import BaseModel, Field
from typing import List, Optional


class QuantumState(BaseModel):
    n: int = Field(..., description="Quantum number (1-5)")
    energy_meV: float = Field(..., description="Energy in millielectronvolts")


class QuantumStatesResponse(BaseModel):
    quantum_states: List[QuantumState]
    fermi_level_meV: float


class TunnelingPoint(BaseModel):
    energy_eV: float = Field(..., description="Barrier energy in eV")
    probability: float = Field(..., ge=0, le=1, description="Tunneling probability (0-1)")


class TunnelingResponse(BaseModel):
    tunneling_curve: List[TunnelingPoint]


class ImpactMetrics(BaseModel):
    toxicity: int = Field(..., ge=0, le=100)
    water_usage: int = Field(..., ge=0, le=100)
    energy_intensity: int = Field(..., ge=0, le=100)
    recyclability: int = Field(..., ge=0, le=100)


class ImpactResponse(BaseModel):
    impact: ImpactMetrics


class AnalysisRequest(BaseModel):
    material: str = Field(..., description="Material ID (e.g., 'mos2', 'graphene')")
    thickness_nm: float = Field(..., gt=0, description="Material thickness in nm")
    substrate: Optional[str] = Field(default="SiO2", description="Substrate material")


class CortexAnalysisResponse(BaseModel):
    summary: str
    assumptions: List[str]
    confidence_score: float = Field(..., ge=0, le=1)
    quantum_states: List[QuantumState]
    tunneling_curve: List[TunnelingPoint]
    impact: ImpactMetrics


class SimulationRequest(BaseModel):
    material_id: str
    lattice_constant_nm: float = Field(..., gt=0)
    bandgap_ev: float = Field(..., ge=0)
    thickness_nm: Optional[float] = Field(default=1.0, gt=0)


class FullSimulationResponse(BaseModel):
    quantum_states: List[QuantumState]
    fermi_level_meV: float
    tunneling_curve: List[TunnelingPoint]
    impact: ImpactMetrics
