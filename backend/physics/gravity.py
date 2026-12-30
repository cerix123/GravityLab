import numpy as np
from .constants import G


def acceleration(x, m):
    delta = x[None, :, :] - x[:, None, :]
    distance = np.linalg.norm(delta, axis=2)
    np.fill_diagonal(distance, np.inf)  # Ignore self-gravity.
    if np.any(distance == 0):
        raise ValueError("Coincident point masses")
    return G * ((m / distance**3)[:, :, None] * delta).sum(axis=1)
