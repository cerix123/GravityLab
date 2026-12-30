"""Load local scenarios and sample each integration at 601 frames."""
import json
from pathlib import Path
import re
import numpy as np
from .body import CelestialBody
from .engine import simulate
from .collisions import simulate_bodies

ROOT = Path(__file__).resolve().parents[1] / "scenarios"


def parse(data):
    try:
        if not all(isinstance(data[k], str) and data[k].strip() for k in ("title", "description")):
            raise ValueError("Missing metadata")
        steps = data["steps"]
        if type(steps) != int or not 600 <= steps <= 60000 or steps % 600:
            raise ValueError("Steps must be a multiple of 600")
        dt, offset = data["dt"], data.get("offset", 0)
        if not np.isfinite([dt, offset]).all() or dt <= 0:
            raise ValueError("Invalid time step or displacement")
        mode = data.get("mode", "point")
        if mode not in ("point", "merge") or (offset and mode == "merge"):
            raise ValueError("Incompatible mode")
        if not 2 <= len(data["bodies"]) <= 50:
            raise ValueError("Expected 2 to 50 bodies")
        bodies = tuple(CelestialBody(**b) for b in data["bodies"])
        if len({b.name for b in bodies}) != len(bodies):
            raise ValueError("Duplicate names")
        if any(not re.fullmatch("#[0-9a-fA-F]{6}", b.color) for b in bodies):
            raise ValueError("Invalid color")
        return dict(data, bodies=bodies, mode=mode, offset=offset)
    except (KeyError, TypeError, AttributeError, OverflowError) as exc:
        raise ValueError("Invalid scenario data") from exc


def catalog():
    return {p.stem: parse(json.loads(p.read_text(encoding="utf-8-sig")))
            for p in sorted(ROOT.glob("*.json"))}


def tracks(scene):
    """Return named paths in metres. NaN marks frames outside a body's lifetime."""
    bodies = scene["bodies"]
    dt, steps = scene["dt"], scene["steps"]
    stride = steps // 600
    if scene["mode"] == "merge":
        paths = {}
        for i, frame in enumerate(simulate_bodies(bodies, dt, steps)):
            if i % stride == 0:
                for b in frame.bodies:
                    if b.name not in paths:
                        paths[b.name] = np.full((601, 3), np.nan)
                    paths[b.name][i // stride] = b.position
        return paths

    x = np.array([b.position for b in bodies], dtype=float)
    v = [b.velocity for b in bodies]
    m = [b.mass for b in bodies]

    def sample():
        return np.array([p for i, (p, _) in enumerate(simulate(x, v, m, dt, steps))
                         if i % stride == 0])

    paths = {}
    if scene["offset"]:
        reference = sample()
        paths.update({"ref:"+b.name: reference[:, j] for j, b in enumerate(bodies)})
        x[0, 0] += scene["offset"]
    result = sample()
    paths.update({b.name: result[:, j] for j, b in enumerate(bodies)})
    return paths
