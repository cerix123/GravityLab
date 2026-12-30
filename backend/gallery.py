import textwrap
import numpy as np
import matplotlib.pyplot as plt
from matplotlib.animation import FuncAnimation
from matplotlib.widgets import Button, Slider
from physics.library import catalog, tracks
from physics import AU, DAY


def preview(key, scene):
    paths = tracks(scene)
    colors = {b.name: b.color for b in scene["bodies"]}
    bound = max(np.nanmax(abs(path)) for path in paths.values())
    unit, label = (AU, "AU") if bound > 1e10 else (1000, "km")
    plt.style.use("dark_background")
    fig = plt.figure(figsize=(11, 6), facecolor="#060914")
    ax = fig.add_axes([.06, .18, .54, .74], aspect="equal", facecolor="#101827")
    ax.grid(alpha=.14)
    ax.set(xlabel=f"x [{label}]", ylabel=f"y [{label}]")
    fig.text(.63,.86,scene["title"],fontsize=17)
    fig.text(.63,.78,textwrap.fill(scene["description"], 38),va="top")
    clock = fig.text(.63,.23,"",color="#67E8F9")
    lines = []
    for name, path in paths.items():
        ref = name.startswith("ref:")
        color = colors.get(name.removeprefix("ref:"), "#34D399")
        line, = ax.plot([], [], color=color, alpha=0 if ref else .6)
        dot, = ax.plot([], [], "o", ms=12 if ref else 7, color=color,
                       mfc="none" if ref else color, label="_ref" if ref else name)
        lines.append((line, dot, path/unit))
    ax.legend(loc="center left", bbox_to_anchor=(1.11,.46), frameon=False, ncol=2)
    slider = Slider(fig.add_axes([.14,.055,.69,.03]), "Klatka", 0, 600, valinit=0, valstep=1)
    playing, zoom = True, False

    def scale(event=None):
        nonlocal zoom
        if event is not None:
            zoom = not zoom
        limit = 2 if zoom else bound/unit*1.1
        ax.set(xlim=(-limit,limit), ylim=(-limit,limit))
        fig.canvas.draw_idle()

    def draw(value):
        i = int(value)
        for line, dot, path in lines:
            line.set_data(*path[:i+1,:2].T)
            dot.set_data(*path[i:i+1,:2].T)
        seconds = scene["dt"]*scene["steps"]*i/600
        clock.set_text(f"{seconds/DAY:.3f} dni  |  {seconds/3600:.2f} h")
        fig.canvas.draw_idle()

    def toggle(event):
        nonlocal playing
        playing = not playing
        pause.label.set_text("Pauza" if playing else "Wznów")
        fig.canvas.draw_idle()

    pause = Button(fig.add_axes([.63,.12,.13,.06]), "Pauza", color="#17304a", hovercolor="#245575")
    pause.on_clicked(toggle)
    if key == "solar":
        inner = Button(fig.add_axes([.77,.12,.2,.06]), "Zmień skalę", color="#17304a", hovercolor="#245575")
        inner.on_clicked(scale)
    slider.on_changed(draw)
    draw(0)
    scale()
    animation = FuncAnimation(fig, lambda _: slider.set_val((slider.val+1)%601)
                              if playing and not slider.drag_active else None,
                              interval=30, cache_frame_data=False)
    plt.show()


if __name__ == "__main__":
    items = list(catalog().items())
    while True:
        print("\nGravityLab")
        for i, (_, scene) in enumerate(items, 1):
            print(i, scene["title"])
        choice = input("Numer eksperymentu (0 = koniec): ").strip()
        if choice == "0":
            break
        if choice in map(str, range(1, len(items)+1)):
            preview(*items[int(choice)-1])
