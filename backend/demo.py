from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np

from physics import DAY, orbit


def render():
    dt = 6 * 3600
    steps = 1461
    days = np.arange(steps + 1) * dt / DAY
    plt.style.use("dark_background")
    fig, (left, right) = plt.subplots(1, 2, figsize=(11, 5), layout="constrained")
    fig.suptitle("GravityLab   /   Sun + Earth   /   365.25 days   /   6 h step", fontsize=16)
    for ax in (left, right):
        ax.set_facecolor("#101827")
        ax.grid(alpha=.15)
    for method, name, color in [
        ("euler", "Euler", "#f59e0b"),
        ("velocity_verlet", "Velocity Verlet", "#38bdf8"),
    ]:
        path, error = orbit(method, dt, steps)
        print(f"{name}: max relative energy error = {error.max():.4e}")
        left.plot(*path[:, :2].T, color=color, label=name)
        left.scatter(*path[-1, :2], color=color, s=45)
        right.semilogy(days, np.ma.masked_less_equal(error, 0), color=color, label=name)
    left.scatter(0, 0, color="#fff4b0", s=140)
    left.set(aspect="equal", xlabel="x [AU]", ylabel="y [AU]", title="Earth relative to Sun")
    right.set(xlabel="Time [days]", ylabel="Relative error (log scale)", title="Energy conservation")
    right.legend()
    fig.savefig(Path(__file__).resolve().parents[1] / "orbit.png", dpi=145)
    plt.close(fig)


if __name__ == "__main__":
    render()
