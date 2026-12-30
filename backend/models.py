from typing import Annotated, Literal
from uuid import UUID, uuid4
from pydantic import BaseModel, ConfigDict, Field, model_validator
from physics import BodyType

Positive = Annotated[float, Field(gt=0, allow_inf_nan=False)]
Vector = tuple[float, float, float]


class Model(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)


class Body(Model):
    id: UUID = Field(default_factory=uuid4)
    name: str = Field(min_length=1, max_length=100, pattern=r"\S")
    mass: Positive
    radius: Positive
    position: Vector
    velocity: Vector
    kind: BodyType = BodyType.CUSTOM
    color: str = Field(default="#38BDF8", pattern="^#[0-9a-fA-F]{6}$")


class Orbit(Model):
    mass: Positive = 5.9722e24
    distance: Positive = 6371000
    companion: float = Field(default=0, ge=0)


class State(Model):
    bodies: list[Body] = Field(min_length=1, max_length=50)

    @model_validator(mode="after")
    def unique(self):
        if len({b.id for b in self.bodies}) != len(self.bodies):
            raise ValueError("Duplicate body ID")
        return self


class Run(State):
    dt: Positive = 3600
    steps: int = Field(default=1, ge=1, le=60000, strict=True)
    sample_every: int = Field(default=1, ge=1, strict=True)
    integrator: Literal["velocity_verlet", "euler"] = "velocity_verlet"
    mode: Literal["point", "merge", "stop"] = "point"

    @model_validator(mode="after")
    def limits(self):
        if (self.steps-1)//self.sample_every >= 1000:
            raise ValueError("Increase sample_every to return at most 1001 frames")
        if self.mode != "point" and self.integrator == "euler":
            raise ValueError("Collision handling requires velocity_verlet")
        if self.steps * len(self.bodies)**2 > (3000000 if self.mode == "point" else 100000):
            raise ValueError("Reduce steps or body count")
        return self
