"""
Analysis logging module.

All analyses are logged with timestamp, parameters, and results.
Format: [TIMESTAMP] Material=X | Thickness=Ynm | Model=PIB+WKB | Confidence=Z
"""

import logging
from datetime import datetime
from pathlib import Path

# Create logs directory
LOG_DIR = Path(__file__).parent / "logs"
LOG_DIR.mkdir(exist_ok=True)

# Configure file handler
log_file = LOG_DIR / "analysis.log"
file_handler = logging.FileHandler(log_file, encoding="utf-8")
file_handler.setLevel(logging.INFO)

# Configure console handler
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.INFO)

# Create formatter
formatter = logging.Formatter(
    "[%(asctime)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M"
)
file_handler.setFormatter(formatter)
console_handler.setFormatter(formatter)

# Create logger
logger = logging.getLogger("cortex_analysis")
logger.setLevel(logging.INFO)
logger.addHandler(file_handler)
logger.addHandler(console_handler)


def log_analysis(
    material: str,
    thickness_nm: float,
    substrate: str,
    confidence: float,
    model: str = "PIB+WKB"
) -> None:
    """
    Log an analysis execution.
    
    Args:
        material: Material identifier
        thickness_nm: Thickness in nanometers
        substrate: Substrate material
        confidence: Confidence score (0-1)
        model: Model identifier (default: PIB+WKB)
    """
    log_entry = (
        f"Material={material} | "
        f"Thickness={thickness_nm}nm | "
        f"Substrate={substrate} | "
        f"Model={model} | "
        f"Confidence={confidence:.2f}"
    )
    logger.info(log_entry)


def log_simulation(
    material: str,
    confinement_nm: float,
    barrier_ev: float,
    n_states: int
) -> None:
    """
    Log a simulation execution.
    
    Args:
        material: Material identifier
        confinement_nm: Confinement length
        barrier_ev: Barrier height
        n_states: Number of quantum states calculated
    """
    log_entry = (
        f"SIMULATION | Material={material} | "
        f"L={confinement_nm}nm | "
        f"V0={barrier_ev}eV | "
        f"States={n_states}"
    )
    logger.info(log_entry)


def log_error(endpoint: str, error: str) -> None:
    """Log an error occurrence."""
    logger.error(f"ERROR | Endpoint={endpoint} | {error}")
