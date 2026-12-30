from dataclasses import dataclass
from enum import StrEnum
from math import isfinite
from uuid import uuid4, UUID
from dataclasses import field


class BodyType(StrEnum):
    STAR = "star"
    PLANET = "planet"
    MOON = "moon"
    ASTEROID = "asteroid"
    COMET = "comet"
    CUSTOM = "custom"


@dataclass(frozen=True)
class CelestialBody:
    """Immutable snapshot. Mass in kg, radius and position in m, velocity in m/s."""
    name: str
    mass: float
    radius: float
    position: tuple[float, float, float]
    velocity: tuple[float, float, float]
    kind: BodyType = BodyType.CUSTOM
    color: str = "#38BDF8"
    id: UUID = field(default_factory=uuid4)

    def __post_init__(self):
        if not self.name.strip() or not all(isfinite(q) and q > 0 for q in (self.mass, self.radius)):
            raise ValueError("Expected name, positive mass and radius")
        object.__setattr__(self, "kind", BodyType(self.kind))
        for key in ("position", "velocity"):
            vector = tuple(map(float, getattr(self, key)))
            if len(vector) != 3 or not all(map(isfinite, vector)):
                raise ValueError("Expected finite 3D vector")
            object.__setattr__(self, key, vector)
