"""Diagnostics for a single snapshot or a batch of snapshots."""
import numpy as np
from .constants import G


def momentum(v, m):
    return np.sum(v * m[:, None], axis=-2)


def center_of_mass(x, m):
    return np.average(x, axis=-2, weights=m)


def energy(x, v, m):
    kinetic = 0.5 * (np.sum(v**2, axis=-1) * m).sum(axis=-1)
    i, j = np.triu_indices(len(m), k=1)
    distances = np.linalg.norm(x[..., i, :] - x[..., j, :], axis=-1)
    if np.any(distances == 0):
        raise ValueError("Coincident point masses")
    potential = -G * np.sum(m[i] * m[j] / distances, axis=-1)
    return kinetic + potential
