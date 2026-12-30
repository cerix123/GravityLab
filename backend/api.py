"""Local GravityLab HTTP service. All physical quantities use SI units."""
from models import Body, Orbit, Run, State
from storage import router as storage_router

import numpy as np
from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from fastapi.exceptions import RequestValidationError


from physics import (AU, DAY, G, BodyType, CelestialBody, energy, center_of_mass,
                     momentum, simulate, simulate_bodies, circular_speed, escape_speed)
from physics.library import catalog

app = FastAPI(title="GravityLab", version="1.0.0",
              description="Mechanika Newtona. Jednostki SI: kg, m, s. Zacznij od POST /api/v1/scenarios/earth-moon/run.")
api = APIRouter(prefix="/api/v1")
SCENES = catalog()
@app.exception_handler(RequestValidationError)
async def invalid(request, exc):
    return JSONResponse(status_code=422, content={"detail": [
        {"loc": e["loc"], "msg": e["msg"]} for e in exc.errors()]})





@api.get("/health")
def health():
    return {"status": "ok"}


@api.get("/constants")
def constants():
    return {"G": G, "AU_m": AU, "day_s": DAY}


@api.get("/scenarios")
def scenarios():
    return [{"id": key, "title": s["title"], "description": s["description"],
             "count": len(s["bodies"])} for key, s in SCENES.items()]


def preset(key):
    if key not in SCENES:
        raise HTTPException(404, "Unknown scenario")
    s = SCENES[key]
    return Run(bodies=[Body.model_validate(b, from_attributes=True) for b in s["bodies"]],
               dt=s["dt"], steps=s["steps"], sample_every=s["steps"]//600, mode=s["mode"])


@api.get("/scenarios/{key}")
def scenario(key: str):
    """The request field can be sent directly to /physics/simulate."""
    run = preset(key)
    s = SCENES[key]
    return {"title": s["title"], "description": s["description"],
            "offset_m": s["offset"], "request": run}


def arrays(bodies):
    return tuple(np.asarray([getattr(b, attr) for b in bodies], dtype=float)
                 for attr in ("position", "velocity", "mass"))


def execute(run):
    frames, events = [], []
    with np.errstate(over="raise", divide="raise", invalid="raise"):
        if run.mode == "point":
            states = simulate(*arrays(run.bodies), run.dt, run.steps, run.integrator)
            for i, (x, v) in enumerate(states):
                if i % run.sample_every == 0 or i == run.steps:
                    bodies = [b.model_copy(update={"position": tuple(p), "velocity": tuple(u)})
                              for b, p, u in zip(run.bodies, x, v)]
                    frames.append({"time": i*run.dt, "bodies": bodies})
        else:
            initial = [CelestialBody(**b.model_dump()) for b in run.bodies]
            for i, frame in enumerate(simulate_bodies(initial, run.dt, run.steps, run.mode)):
                for t, a, b in frame.contacts:
                    events.append({"time": t, "ids": [a.id, b.id]})
                if i % run.sample_every == 0 or i == run.steps or (run.mode == "stop" and frame.contacts):
                    frames.append({"time": frame.time, "bodies": frame.bodies})
        for snapshot in frames:
            try:
                snapshot["energy_J"] = float(energy(*arrays(snapshot["bodies"])))
            except (ValueError, FloatingPointError):
                # A singular snapshot has no finite mechanical energy.
                snapshot["energy_J"] = None
    return {"frames": frames, "events": events}


@api.post("/scenarios/{key}/run")
def run_scenario(key: str):
    """Run a preset. Butterfly also returns the displaced trajectory."""
    run = preset(key)
    result = execute(run)
    if offset := SCENES[key]["offset"]:
        b = run.bodies[0]
        x, y, z = b.position
        b.position = (x+offset, y, z)
        result["perturbed"] = execute(run)["frames"]
    return result


@api.post("/physics/simulate")
def batch(run: Run):
    """Include the initial and final states, with time in seconds."""
    return execute(run)


@api.post("/physics/step")
def step(run: Run):
    """Advance exactly one step, regardless of steps."""
    return execute(run.model_copy(update={"steps": 1}))


@api.post("/physics/compare")
def compare(run: Run):
    """Compare point-mass integrators with identical initial conditions."""
    if run.mode != "point":
        raise HTTPException(422, "Comparison requires point mode")
    return {method: execute(run.model_copy(update={"integrator": method}))
            for method in ("euler", "velocity_verlet")}


@api.post("/physics/analyze")
def analyze(state: State):
    x, v, m = arrays(state.bodies)
    with np.errstate(over="raise", divide="raise", invalid="raise"):
        return {"energy_J": float(energy(x, v, m)), "momentum": momentum(v, m).tolist(),
                "center_of_mass_m": center_of_mass(x, m).tolist()}


@api.post("/physics/circular-orbit")
def circular(data: Orbit):
    return {"speed_m_s": circular_speed(**data.model_dump())}


@api.post("/physics/escape-velocity")
def escape(data: Orbit):
    return {"speed_m_s": escape_speed(**data.model_dump())}


@app.exception_handler(FloatingPointError)
@app.exception_handler(OverflowError)
@app.exception_handler(ValueError)
async def physical_error(request, exc):
    return JSONResponse(status_code=422, content={"detail": "Invalid physical state or numeric range"})


api.include_router(storage_router)
app.include_router(api)


app.mount("/", StaticFiles(directory=Path(__file__).resolve().parents[1] / "frontend", html=True), name="frontend")
