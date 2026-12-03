# chart_agent.py
#
# Agent 4 — Charting.
# The LLM never writes code that we run. It only chooses a chart *spec*
# (chart type + which columns to plot + a title) as JSON. The spec is checked
# against the real DataFrame, and the chart is drawn by the fixed code below.
import io
import json
import re

import pandas as pd
from matplotlib.figure import Figure

from llm import call_llm

ALLOWED_TYPES = {"bar", "line", "pie"}
MAX_POINTS = 30          # keep charts readable
MAX_TITLE_LEN = 80
TIME_HINTS = ("date", "month", "year", "day", "week", "quarter", "period")


def _unique_columns(df):
    # SQL like "SELECT a.type, l.type" yields two columns with the same name;
    # keep the first so every column name points at exactly one column.
    return df.loc[:, ~df.columns.duplicated()]


def _numeric_columns(df):
    return [c for c in df.columns if pd.api.types.is_numeric_dtype(df[c])]


def default_spec(df):
    """Rule-based fallback: first label-like column vs first numeric column."""
    numeric = _numeric_columns(df)
    if not numeric:
        return None
    labels = [c for c in df.columns if c not in numeric]
    x = labels[0] if labels else df.columns[0]
    y = next((c for c in numeric if c != x), None)
    if y is None:
        return None
    chart_type = "line" if any(h in str(x).lower() for h in TIME_HINTS) else "bar"
    return {"type": chart_type, "x": x, "y": y, "title": f"{y} by {x}"}


def _parse_json(text):
    match = re.search(r"\{.*?\}", text or "", re.DOTALL)
    if not match:
        return None
    try:
        data = json.loads(match.group(0))
    except (ValueError, TypeError):
        return None
    return data if isinstance(data, dict) else None


def validate_spec(spec, df):
    """Return a cleaned spec if every field refers to something real, else None."""
    if not isinstance(spec, dict):
        return None
    chart_type = str(spec.get("type", "")).strip().lower()
    x, y = spec.get("x"), spec.get("y")
    if chart_type not in ALLOWED_TYPES:
        return None
    if x not in df.columns or y not in df.columns or x == y:
        return None
    if y not in _numeric_columns(df):
        return None
    if chart_type == "pie" and (df[y].dropna() < 0).any():
        chart_type = "bar"  # pie charts cannot show negative values
    title = str(spec.get("title") or f"{y} by {x}")[:MAX_TITLE_LEN]
    return {"type": chart_type, "x": x, "y": y, "title": title}


def generate_chart_spec(query, df):
    """Ask the LLM for a chart spec; fall back to a rule-based one if it is unusable."""
    df = _unique_columns(df)
    fallback = default_spec(df)
    if fallback is None:
        return None  # nothing numeric to plot

    prompt = f"""You are a data visualisation assistant.
Pick the best chart for the user's question and the DataFrame below.

User Query: {query}
Columns and types:
{df.dtypes.to_string()}
Sample rows:
{df.head(3).to_string()}

Reply with ONLY one JSON object, no code and no explanation, in this exact shape:
{{"type": "bar" or "line" or "pie", "x": "<label column name>", "y": "<numeric column name>", "title": "<short chart title>"}}

JSON:"""

    spec = validate_spec(_parse_json(call_llm(prompt)), df)
    return spec or fallback


def _escape(text):
    # Matplotlib treats $...$ as maths markup; show dollar signs literally.
    return str(text).replace("$", r"\$")


def draw_chart(ax, spec, df):
    df = _unique_columns(df)
    data = df[[spec["x"], spec["y"]]].dropna().head(MAX_POINTS)
    labels = [_escape(v) for v in data[spec["x"]]]
    values = data[spec["y"]].tolist()

    if spec["type"] == "pie":
        ax.pie(values, labels=labels, autopct="%1.1f%%", startangle=90)
        ax.axis("equal")
    elif spec["type"] == "line":
        ax.plot(labels, values, marker="o")
        ax.set_xlabel(_escape(spec["x"]))
        ax.set_ylabel(_escape(spec["y"]))
        ax.tick_params(axis="x", labelrotation=45)
    else:
        ax.bar(labels, values)
        ax.set_xlabel(_escape(spec["x"]))
        ax.set_ylabel(_escape(spec["y"]))
        ax.tick_params(axis="x", labelrotation=45)
    ax.set_title(_escape(spec["title"]))


def render_chart_png(spec, df):
    """Draw the chart off-screen and return PNG bytes (thread-safe: no pyplot state)."""
    fig = Figure(figsize=(8, 5))
    ax = fig.add_subplot()
    draw_chart(ax, spec, df)
    buf = io.BytesIO()
    fig.savefig(buf, format="png", bbox_inches="tight", dpi=150)
    return buf.getvalue()


def show_chart(spec, df):
    """CLI only: open the chart in a desktop window."""
    import matplotlib.pyplot as plt

    fig, ax = plt.subplots(figsize=(8, 5))
    draw_chart(ax, spec, df)
    fig.tight_layout()
    plt.show()
