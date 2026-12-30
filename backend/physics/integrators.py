"""Fixed-step integrators. Carry acceleration forward to avoid recomputation."""
from .gravity import acceleration


def euler(x, v, a, m, dt):
    new_x = x + v * dt
    return new_x, v + a * dt, acceleration(new_x, m)


def velocity_verlet(x, v, a, m, dt):
    new_x = x + v * dt + 0.5 * a * dt**2
    new_a = acceleration(new_x, m)
    return new_x, v + 0.5 * (a + new_a) * dt, new_a
