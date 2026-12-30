"""Three equal stars. Coordinates in AU, time in sqrt(AU^3/GM)."""
import numpy as np
from .constants import AU, G
from .engine import simulate
from .scenarios import MASSES

TIME = np.sqrt(AU**3 / (G * MASSES[0]))
PERIOD = 6.325914


def initial(scene, offset=0):
    if scene == "eight":
        x = np.array([[.97000436, -.24308753, 0], [-.97000436, .24308753, 0], [0., 0, 0]])
        v = np.outer([1, 1, -2], [.466203685, .43236573, 0])
    elif scene == "triangle":
        x = np.array([[1., 0, 0], [-.5, np.sqrt(.75), 0], [-.5, -np.sqrt(.75), 0]])
        v = np.column_stack((-x[:, 1], x[:, 0], x[:, 2])) / 3**.25
    else:
        raise ValueError(scene)
    x[0, 0] += offset
    return x * AU, v * AU / TIME, np.full(3, MASSES[0])


def track(scene, duration, offset=0, substeps=20, frames=600):
    states = simulate(*initial(scene, offset), TIME*duration/(frames*substeps), frames*substeps)
    return np.array([x for i, (x, _) in enumerate(states) if i % substeps == 0]) / AU


def distance(a, b):
    return np.sqrt(np.mean(np.sum((a-b)**2, axis=-1), axis=-1))
