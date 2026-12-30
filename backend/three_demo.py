from pathlib import Path
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation
from matplotlib.widgets import Button, Slider
import numpy as np
from physics.three import track, distance, PERIOD, TIME
from physics import DAY


def main():
    a = track("triangle", 22)
    b = track("triangle", 22, 1e-5)
    scenes = [
        ("Ósemka", PERIOD, track("eight", PERIOD), None),
        ("Zaburzona ósemka", 12, track("eight", 12, .3), None),
        ("Efekt motyla", 22, b, a),
    ]
    error = distance(a, b)
    plt.style.use("dark_background")
    fig = plt.figure(figsize=(11, 6), facecolor="#060914")
    ax = fig.add_axes([.04, .20, .55, .68], aspect="equal")
    graph = fig.add_axes([.65, .34, .31, .41])
    fig.text(.055, .92, "GravityLab    /    Trzy gwiazdy", fontsize=18)
    status = fig.text(.64, .21, "", color="#9adfff", fontsize=11)
    slider = Slider(fig.add_axes([.13, .12, .74, .03]), "Klatka", 0, 600, valinit=0, valstep=1)
    index, playing = 0, True
    artists = []
    cursor = distances = None

    def draw(value):
        i = int(value)
        _, duration, x, ref = scenes[index]
        for j, (trail, dot, ring) in enumerate(artists):
            trail.set_data(*x[max(0,i-120):i+1, j, :2].T)
            dot.set_data(*x[i:i+1, j, :2].T)
            if ref is not None:
                ring.set_data(*ref[i:i+1, j, :2].T)
        cursor.set_xdata([i, i])
        metric = error[i] if ref is not None else distances[i]
        status.set_text(f"Dzień {duration*TIME*i/600/DAY:.1f}    •    {metric:.4g} AU")
        fig.canvas.draw_idle()

    def select(k):
        nonlocal index, cursor, distances
        index = k
        name, duration, x, ref = scenes[k]
        artists.clear()
        ax.clear()
        graph.clear()
        for panel in (ax, graph):
            panel.set_facecolor("#101827")
            panel.grid(alpha=.14)
        ax.set(xlim=(-1.7,1.7), ylim=(-1.7,1.7), xlabel="x [AU]", ylabel="y [AU]", title=name)
        for j, color in enumerate(["#38bdf8", "#ffbe55", "#cf9aff"]):
            line, = ax.plot([], [], color=color, alpha=.7)
            dot, = ax.plot([], [], "o", color=color, ms=10)
            ring, = ax.plot([], [], "o", mec=color, mfc="none", ms=15)
            artists.append((line, dot, ring))
        distances = np.linalg.norm(x[:,0]-x[:,1], axis=1)
        if ref is None:
            graph.plot(distances, color="#38bdf8")
            graph.set_title("Odległość A–B [AU]")
        else:
            graph.semilogy(error, color="#ffbe55")
            graph.set_title("Rozbieżność RMS [AU] • skala log")
            ax.text(.03,.94,"Obręcze = układ bez przesunięcia", transform=ax.transAxes)
        graph.set_xlabel("Klatka")
        cursor = graph.axvline(0, color="white")
        slider.set_val(0)

    def toggle(event):
        nonlocal playing
        playing = not playing
        buttons[-1].label.set_text("Pauza" if playing else "Wznów")
        fig.canvas.draw_idle()

    slider.on_changed(draw)
    buttons = []
    for k, label in enumerate([s[0] for s in scenes]+["Pauza"]):
        btn = Button(fig.add_axes([.045+.235*k,.025,.21,.06]), label,
                     color="#17304a", hovercolor="#245575")
        btn.on_clicked(toggle if k==3 else lambda event, k=k: select(k))
        buttons.append(btn)
    select(2)
    slider.set_val(600)
    fig.savefig(Path(__file__).resolve().parents[1]/"three.png")
    select(0)
    animation = FuncAnimation(fig, lambda _: slider.set_val((slider.val+1)%601)
                              if playing and not slider.drag_active else None,
                              interval=30, cache_frame_data=False)
    plt.show()


if __name__ == "__main__":
    main()

