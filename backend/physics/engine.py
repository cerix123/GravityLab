import numpy as np
from .gravity import acceleration
from .integrators import euler, velocity_verlet

METHODS = {"euler": euler, "velocity_verlet": velocity_verlet}


def simulate(x, v, m, dt, steps, method="velocity_verlet"):
    """Yield independent position and velocity snapshots, including t=0."""
    if method not in METHODS:
        raise ValueError("Unknown integration method")
    if not np.isfinite(dt) or dt <= 0 or not isinstance(steps, int) or steps < 0:
        raise ValueError("Invalid time range")
    x, v, m = (np.array(value, dtype=float, copy=True) for value in (x, v, m))
    if m.ndim != 1 or not m.size or x.shape != (m.size, 3) or x.shape != v.shape:
        raise ValueError("Expected N masses and two N by 3 arrays")
    if np.any(m <= 0) or not all(np.isfinite(z).all() for z in (x, v, m)):
        raise ValueError("Use finite values and positive masses")
    advance = METHODS[method]
    a = acceleration(x, m)
    yield x.copy(), v.copy()
    for _ in range(steps):
        x, v, a = advance(x, v, a, m, dt)
        yield x.copy(), v.copy()
