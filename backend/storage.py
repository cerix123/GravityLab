"""Transactional local saves. One SQLite connection per request."""
from contextlib import contextmanager, closing
from datetime import datetime, timezone
import json
from pathlib import Path
import sqlite3
from typing import Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, HTTPException, Response
from pydantic import Field
from models import Model, Run

DB = Path(__file__).resolve().parent / "data" / "gravitylab.sqlite3"
router = APIRouter(prefix="/simulations", tags=["Simulations"])


class Save(Model):
    name: str = Field(min_length=1, max_length=120, pattern=r"\S")
    description: str = Field(default="", max_length=4000)
    initial: Run
    current: Run | None = None
    time_s: float = Field(default=0, ge=0)


class Archive(Model):
    version: Literal[1]
    simulation: Save


@contextmanager
def database():
    DB.parent.mkdir(parents=True, exist_ok=True)
    with closing(sqlite3.connect(DB)) as db:
        db.row_factory = sqlite3.Row
        db.executescript("""
            PRAGMA foreign_keys = ON;
            CREATE TABLE IF NOT EXISTS simulations(
                id TEXT PRIMARY KEY, name TEXT NOT NULL, description TEXT NOT NULL,
                time_s REAL NOT NULL, initial TEXT NOT NULL,
                created_at TEXT NOT NULL, updated_at TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS settings(
                simulation_id TEXT PRIMARY KEY REFERENCES simulations(id) ON DELETE CASCADE,
                config TEXT NOT NULL);
            CREATE TABLE IF NOT EXISTS bodies(
                simulation_id TEXT REFERENCES simulations(id) ON DELETE CASCADE,
                ordinal INTEGER NOT NULL, body TEXT NOT NULL,
                PRIMARY KEY(simulation_id, ordinal));
        """)
        with db:
            db.execute("BEGIN")
            yield db


def read(db, key):
    row = db.execute("SELECT * FROM simulations WHERE id=?", (key,)).fetchone()
    if not row:
        raise HTTPException(404, "Simulation not found")
    result = dict(row)
    result["initial"] = json.loads(row["initial"])
    config = db.execute("SELECT config FROM settings WHERE simulation_id=?", (key,)).fetchone()
    result["current"] = json.loads(config[0])
    rows = db.execute("SELECT body FROM bodies WHERE simulation_id=? ORDER BY ordinal", (key,))
    result["current"]["bodies"] = [json.loads(r[0]) for r in rows]
    return result


def write(data, key=None):
    now = datetime.now(timezone.utc).isoformat()
    state = data.current or data.initial
    with database() as db:
        if key is None:
            key = str(uuid4())
            db.execute("INSERT INTO simulations VALUES (?,?,?,?,?,?,?)",
                       (key, data.name, data.description, data.time_s,
                        data.initial.model_dump_json(), now, now))
        else:
            changed = db.execute("""UPDATE simulations SET name=?,description=?,time_s=?,
                initial=?,updated_at=? WHERE id=?""", (data.name, data.description, data.time_s,
                data.initial.model_dump_json(), now, key))
            if not changed.rowcount:
                raise HTTPException(404, "Simulation not found")
            db.execute("DELETE FROM bodies WHERE simulation_id=?", (key,))
        db.execute("INSERT OR REPLACE INTO settings VALUES (?,?)",
                   (key, state.model_dump_json(exclude={"bodies"})))
        db.executemany("INSERT INTO bodies VALUES (?,?,?)",
                       [(key, i, b.model_dump_json()) for i, b in enumerate(state.bodies)])
        return read(db, key)


@router.get("")
def list_saves(q: str = ""):
    with database() as db:
        rows = db.execute("""SELECT id,name,description,time_s,created_at,updated_at
                             FROM simulations ORDER BY updated_at DESC""")
        return [dict(r) for r in rows if q.casefold() in r["name"].casefold()]


@router.post("", status_code=201)
def create(data: Save):
    return write(data)


@router.post("/import", status_code=201)
def import_save(data: Archive):
    return write(data.simulation)


@router.get("/{key}")
def load(key: UUID):
    with database() as db:
        return read(db, str(key))


@router.put("/{key}")
def update(key: UUID, data: Save):
    return write(data, str(key))


@router.delete("/{key}", status_code=204)
def delete(key: UUID):
    with database() as db:
        if not db.execute("DELETE FROM simulations WHERE id=?", (str(key),)).rowcount:
            raise HTTPException(404, "Simulation not found")
    return Response(status_code=204)


def snapshot(key):
    record = load(key)
    return Save.model_validate({k: record[k] for k in Save.model_fields})


@router.post("/{key}/duplicate", status_code=201)
def duplicate(key: UUID):
    data = snapshot(key)
    data.name = data.name[:112] + " (kopia)"
    return write(data)


@router.get("/{key}/export")
def export_save(key: UUID, response: Response) -> Archive:
    response.headers["Content-Disposition"] = f'attachment; filename="gravitylab-{key}.json"'
    return Archive(version=1, simulation=snapshot(key))
