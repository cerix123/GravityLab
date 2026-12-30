"""Open the app in the system browser after Uvicorn starts."""
import threading
import time
import webbrowser

import uvicorn


def open_when_ready(server):
    for _ in range(150):
        if server.started:
            webbrowser.open("http://127.0.0.1:8000/")
            return
        time.sleep(.1)


if __name__ == "__main__":
    server = uvicorn.Server(uvicorn.Config("api:app", host="127.0.0.1", port=8000))
    threading.Thread(target=open_when_ready, args=(server,), daemon=True).start()
    server.run()
