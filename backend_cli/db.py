import os
import sqlite3
from pathlib import Path

import pandas as pd

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "natwest_enterprise.db")


def run_query(sql):
    # mode=ro opens the database read-only: SQLite itself refuses any write,
    # even if a harmful query slips past the checks in validator.py.
    conn = sqlite3.connect(Path(DB_PATH).as_uri() + "?mode=ro", uri=True)
    try:
        return pd.read_sql_query(sql, conn)
    finally:
        conn.close()
