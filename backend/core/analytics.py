import pandas as pd

def compute_change(df, value_col):
    if len(df) < 2:
        return 0

    prev = df[value_col].iloc[-2]
    curr = df[value_col].iloc[-1]

    if prev == 0:
        return 0

    return ((curr - prev) / prev) * 100


def top_contributors(df, group_col, value_col):
    df_sorted = df.sort_values(by=value_col, ascending=False)
    return df_sorted.head(3)


def compute_confidence(df):
    if df is None or df.empty:
        return "Low"
    
    if len(df) >= 3:
        return "High"
    
    return "Medium"