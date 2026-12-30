"""Pairwise contacts along the linear drift of a leapfrog step."""
from dataclasses import dataclass, replace
from itertools import combinations
from math import sqrt
import numpy as np
from .body import CelestialBody
from .gravity import acceleration


@dataclass(frozen=True)
class Frame:
    time: float
    bodies: tuple[CelestialBody, ...]
    contacts: tuple = ()


def merge(a, b):
    mass = a.mass + b.mass
    def average(key):
        return tuple((a.mass*x + b.mass*y)/mass
                     for x, y in zip(getattr(a, key), getattr(b, key)))
    primary = max((a, b), key=lambda body: body.mass)
    return CelestialBody(f"{a.name} + {b.name}", mass, np.cbrt(a.radius**3 + b.radius**3),
                         average("position"), average("velocity"), primary.kind, primary.color)


def contact_time(a, b):
    r = np.subtract(a.position, b.position)
    v = np.subtract(a.velocity, b.velocity)
    gap = r @ r - (a.radius + b.radius)**2
    if gap <= 0:
        return 0.
    approach = -(r @ v)
    disc = approach**2 - (v @ v) * gap
    if approach <= 0 or disc < 0:
        return np.inf
    return gap / (approach + sqrt(disc))


def drift(bodies, duration):
    return tuple(replace(b, position=np.array(b.position) + duration*np.array(b.velocity))
                 for b in bodies)


def kick(bodies, duration):
    x = np.array([b.position for b in bodies])
    m = np.array([b.mass for b in bodies], dtype=float)
    return tuple(replace(b, velocity=b.velocity + duration*a)
                 for b, a in zip(bodies, acceleration(x, m)))


def simulate_bodies(bodies, dt, steps, mode="merge"):
    """Velocity Verlet with swept sphere contacts. Stop returns a partial drift."""
    bodies = tuple(bodies)
    if not bodies or mode not in ("merge", "stop") or not np.isfinite(dt) or dt <= 0:
        raise ValueError("Invalid simulation settings")
    if not isinstance(steps, int) or steps < 0:
        raise ValueError("Invalid step count")
    for step in range(steps + 1):
        remaining = dt if step else 0
        if step:
            bodies = kick(bodies, dt / 2)
        events = []
        while len(bodies) > 1:
            t, i, j = min((contact_time(bodies[i], bodies[j]), i, j)
                          for i, j in combinations(range(len(bodies)), 2))
            if t > remaining:
                break
            bodies = drift(bodies, t)
            remaining -= t
            a, b = bodies[i], bodies[j]
            time = step * dt - remaining
            events.append((time, a, b))
            if mode == "stop":
                yield Frame(time, bodies, tuple(events))
                return
            bodies = tuple(b for k, b in enumerate(bodies) if k not in (i, j)) + (merge(a, b),)
        if step:
            bodies = kick(drift(bodies, remaining), dt / 2)
        yield Frame(step * dt, bodies, tuple(events))
