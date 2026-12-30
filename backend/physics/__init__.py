from .constants import G, AU, DAY
from .scenarios import MASSES, circular_pair
from .gravity import acceleration
from .engine import simulate
from .analytics import energy, momentum, center_of_mass


def orbit(method="velocity_verlet", dt=3600, steps=8766):
    """Sun-Earth relative position in AU and fractional energy drift."""
    import numpy as np

    states = np.array(list(simulate(*circular_pair(), MASSES, dt, steps, method)))
    x, v = states[:, 0], states[:, 1]
    total = energy(x, v, MASSES)
    return (x[:, 1] - x[:, 0]) / AU, np.abs((total - total[0]) / total[0])

from .body import CelestialBody, BodyType
from .collisions import simulate_bodies
from .units import convert, circular_speed, escape_speed
