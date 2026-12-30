"""Head-on impact of two model planets."""
from pathlib import Path
import numpy as np
from physics import CelestialBody, BodyType, simulate_bodies, momentum


def experiment():
    planets = (
        CelestialBody("A", 6e24, 6.4e6, (-18e6, 0, 0), (2000, 0, 0), BodyType.PLANET),
        CelestialBody("B", 3e24, 5e6, (18e6, 0, 0), (-3000, 0, 0), BodyType.PLANET),
    )
    return list(simulate_bodies(planets, dt=10, steps=600))


def totals(frame):
    masses = np.array([b.mass for b in frame.bodies])
    return masses.sum(), momentum(np.array([b.velocity for b in frame.bodies]), masses)


if __name__ == "__main__":
    import matplotlib.pyplot as plt

    frames = experiment()
    impact, a, b = next(f.contacts[0] for f in frames if f.contacts)
    final = frames[-1].bodies[0]
    for f in (frames[0], frames[-1]):
        print(f.time, totals(f))
    print("Impact [s]", impact, "radius [km]", final.radius / 1000, "velocity", final.velocity)
    plt.style.use("dark_background")
    fig, ax = plt.subplots(figsize=(10, 5), layout="constrained")
    ax.set_facecolor("#101827")
    ax.set(xlabel="Czas [min]", ylabel="Położenie środka [km]",
           title="GravityLab   /   Zderzenie dwóch planet")
    for body, color in zip((a, b, final), ("#38bdf8", "#fbbf24", "#34d399")):
        points = [(f.time, p.position[0]) for f in frames for p in f.bodies if p.id == body.id]
        contact_x = body.position[0] if body != final else final.position[0] - final.velocity[0]*(6000-impact)
        points.append((impact, contact_x))
        t, x = np.array(sorted(points)).T
        ax.plot(t/60, x/1000, color=color, label=body.name)
        ax.fill_between(t/60, (x-body.radius)/1000, (x+body.radius)/1000, alpha=.19, color=color)
    ax.axvline(impact/60, ls="--", color="white", label=f"Kontakt po {impact/60:.2f} min")
    ax.legend(ncol=4, loc="upper right")
    ax.grid(alpha=.12)
    fig.savefig(Path(__file__).resolve().parents[1] / "collision.png", dpi=140)
