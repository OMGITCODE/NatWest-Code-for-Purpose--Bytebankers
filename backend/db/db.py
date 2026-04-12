import os
import sqlite3
import pandas as pd

def run_query(sql):
    conn = sqlite3.connect(os.path.join(os.path.dirname(__file__), "natwest_enterprise.db"))
    df = pd.read_sql_query(sql, conn)
    conn.close()
    return df