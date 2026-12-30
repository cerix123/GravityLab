import numpy as np
from .constants import AU, G

MASSES = np.array([1.98847e30, 5.9722e24])


def circular_pair():
    """Place both bodies around their common center of mass."""
    weights = np.array([-MASSES[1], MASSES[0]]) / MASSES.sum()
    speed = np.sqrt(G * MASSES.sum() / AU)
    return weights[:, None] * [AU, 0, 0], weights[:, None] * [0, speed, 0]
