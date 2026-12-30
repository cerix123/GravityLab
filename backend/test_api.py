"""Exercise the actual HTTP stack on an ephemeral loopback port."""
import json
import tempfile
from pathlib import Path
from unittest.mock import patch
import socket
import threading
import time
import unittest
from http.client import HTTPConnection

import uvicorn
from api import app


class ApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        folder = cls.enterClassContext(tempfile.TemporaryDirectory())
        cls.enterClassContext(patch("storage.DB", Path(folder) / "test.sqlite3"))
        sock = socket.socket()
        sock.bind(("127.0.0.1", 0))
        cls.port = sock.getsockname()[1]
        cls.server = uvicorn.Server(uvicorn.Config(app, log_level="error", ws="none"))
        worker = threading.Thread(target=cls.server.run, kwargs={"sockets": [sock]}, daemon=True)
        worker.start()
        cls.addClassCleanup(worker.join, 4)
        cls.addClassCleanup(setattr, cls.server, "should_exit", True)
        for _ in range(500):
            if cls.server.started:
                return
            time.sleep(.01)
        raise RuntimeError("Server startup failed")

    def call(self, path, body=None, status=200, method=None):
        conn = HTTPConnection("127.0.0.1", self.port, timeout=15)
        try:
            conn.request(method or ("GET" if body is None else "POST"), path,
                         None if body is None else json.dumps(body),
                         {"Content-Type": "application/json"})
            res = conn.getresponse()
            raw = res.read()
            self.assertEqual(res.status, status, raw[:200])
            return json.loads(raw) if "json" in res.getheader("Content-Type","") else raw
        finally:
            conn.close()

    def test_docs(self):
        self.assertIn(b"SwaggerUIBundle", self.call("/docs"))
        self.assertIn(b"redoc", self.call("/redoc"))
        self.assertEqual(len(self.call("/openapi.json")["paths"]), 16)
        self.assertEqual(self.call("/api/v1/health")["status"], "ok")
        self.assertGreater(self.call("/api/v1/constants")["G"], 0)

    def test_catalog(self):
        base = "/api/v1/scenarios"
        for item in self.call(base):
            path = base + "/" + item["id"]
            self.call(path)
            data = self.call(path + "/run", {})
            self.assertEqual(len(data["frames"]), 601)
            if item["id"] == "collision":
                self.assertEqual(len(data["events"]), 1)
            if item["id"] == "butterfly":
                self.assertEqual(len(data["perturbed"]), 601)
        self.call(base+"/missing", status=404)

    def test_engine(self):
        base = "/api/v1/physics/"
        data = self.call("/api/v1/scenarios/earth-moon")["request"]
        data.update(steps=7, sample_every=3)
        frames = self.call(base+"simulate", data)["frames"]
        self.assertEqual(len(frames), 4)
        for frame in frames:
            result = self.call(base+"analyze", {"bodies": frame["bodies"]})
            self.assertEqual(frame["energy_J"], result["energy_J"])
        self.assertAlmostEqual(frames[-1]["time"], 7*data["dt"])
        self.assertEqual(len(self.call(base+"step", data)["frames"]), 2)
        self.assertIn("euler", self.call(base+"compare", data))
        self.assertLess(self.call(base+"analyze", {"bodies":data["bodies"]})["energy_J"], 0)
        self.call(base+"simulate", data | {"dt": -1}, 422)
        data["bodies"][0]["position"] = data["bodies"][1]["position"]
        self.call(base+"simulate", data, 422)

    def test_speed(self):
        for path, speed in [("escape-velocity", 11190), ("circular-orbit", 7910)]:
            self.assertAlmostEqual(self.call("/api/v1/physics/"+path, {})["speed_m_s"], speed, delta=5)

    def test_save_round_trip(self):
        base = "/api/v1/simulations"
        config = self.call("/api/v1/scenarios/earth-moon")["request"]
        data = {"name": "Księżyc", "initial": config}
        first = self.call(base, data, 201)
        url = base + "/" + first["id"]
        self.assertEqual(self.call(url)["current"], config)
        self.assertTrue(self.call(base+"?q=ksi"))
        frame = self.call("/api/v1/physics/step", config)["frames"][-1]
        data.update(name="Po kroku", time_s=frame["time"], current=config | {"bodies":frame["bodies"]})
        updated = self.call(url, data, method="PUT")
        self.assertEqual(updated["initial"], config)
        self.assertNotEqual(updated["current"], config)
        clone = self.call(url+"/duplicate", {}, 201)
        self.assertNotEqual(clone["id"], first["id"])
        archive = self.call(url+"/export")
        restored = self.call(base+"/import", archive, 201)
        self.assertEqual(restored["current"], data["current"])
        self.assertNotEqual(restored["id"], first["id"])
        self.call(url, status=204, method="DELETE")
        self.call(url, status=404)
        self.assertEqual(self.call(base+"/"+clone["id"])["current"], data["current"])
        for item in (clone, restored):
            self.call(base+"/"+item["id"], status=204, method="DELETE")
        from storage import database
        with database() as db:
            for table in ("settings", "bodies"):
                self.assertEqual(db.execute(f"SELECT count(*) FROM {table}").fetchone()[0], 0)

    def test_reject_bad_save(self):
        base = "/api/v1/simulations"
        config = self.call("/api/v1/scenarios/binary")["request"]
        data = {"name": "Test", "initial": config}
        self.call(base+"/import", {"version":2, "simulation":data}, 422)
        self.call(base, data | {"time_s":-1}, 422)
        self.assertEqual(self.call(base), [])

    def test_frontend(self):
        self.assertIn(b'GravityLab', self.call("/"))
        for path in ("/app.js", "/art.js", "/camera.js", "/depth.js", "/surfaces.js", "/orbit.js", "/editor.js", "/analysis.js", "/series.js", "/style.css"):
            self.assertTrue(self.call(path))
