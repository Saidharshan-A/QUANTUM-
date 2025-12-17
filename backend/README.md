# Quantum Material Analysis Backend

Physics-based API for quantum material simulations.

## Setup

```bash
cd backend
pip install -r requirements.txt
python main.py
```

Server runs at `http://localhost:8000`

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Health check |
| `/materials` | GET | List available materials |
| `/quantum-states/{material_id}` | GET | Quantum confinement energies (PIB model) |
| `/tunneling/{material_id}` | GET | Tunneling probability curve (WKB) |
| `/impact/{material_id}` | GET | Sustainability metrics |
| `/analyze` | POST | Cortex AI analysis (main endpoint) |
| `/simulate` | POST | Full simulation with custom params |

## Physics Models

### Quantum Confinement (Particle-in-a-Box)
```
E_n = n²h² / (8mL²)
```
- n: quantum number (1-5)
- L: confinement length (nm)
- m: effective electron mass (material-dependent)

### Tunneling (WKB Approximation)
```
T(E) = exp(-2κa)
κ = √(2m(V₀-E)/ℏ²)
```
- V₀: barrier height (eV)
- a: barrier width (nm)
- E: electron energy

## Example: Cortex Analysis

```bash
curl -X POST http://localhost:8000/analyze \
  -H "Content-Type: application/json" \
  -d '{"material": "MoS2", "thickness_nm": 3.2, "substrate": "SiO2"}'
```

Response:
```json
{
  "summary": "Molybdenum Disulfide (MoS₂) at 3.2 nm shows moderate quantum confinement...",
  "assumptions": ["Effective mass approximation used", ...],
  "confidence_score": 0.85,
  "quantum_states": [...],
  "tunneling_curve": [...],
  "impact": {...}
}
```

## Logs

All analyses logged to `backend/logs/analysis.log`:
```
[2025-01-12 14:32] Material=MoS2 | Thickness=3.2nm | Model=PIB+WKB | Confidence=0.85
```
