import sqlite3
import pandas as pd

def run_query(sql):
    conn = sqlite3.connect("natwest_enterprise.db")
    df = pd.read_sql_query(sql, conn)
    conn.close()
    return df