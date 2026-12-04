"""Terminal front-end for the same streaming pipeline the web API uses.

Run from the backend/ folder:  python demo.py
Charts are saved as PNG files next to this script instead of opening a window.
"""
import base64
import os

import pandas as pd

from pipeline import run_pipeline

CHART_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "last_chart.png")


def print_chunk(chunk):
    if chunk.get("success") is False:
        print("\nError:", chunk.get("error"))
        return

    step = chunk.get("step")
    if step == "message":
        print("...", chunk["message"])
    elif step == "intent":
        print("Intent:", chunk["intent"])
    elif step == "sql":
        print("\nSQL:\n", chunk["sql"])
    elif step == "data":
        print(f"\nData ({chunk['row_count']} rows):")
        print(pd.DataFrame(chunk["data"], columns=chunk["columns"]).head(10).to_string(index=False))
    elif step == "explanation":
        print("\nExplanation:\n", chunk["explanation"])
        print("\nConfidence:", chunk["confidence"])
    elif step == "chart":
        encoded = chunk["chart_base64"].split(",", 1)[1]
        with open(CHART_PATH, "wb") as f:
            f.write(base64.b64decode(encoded))
        print(f"\nChart ({chunk['chart_spec']['type']}) saved to {CHART_PATH}")


def main():
    print("=== Talk to Data Demo ===  (Ctrl+C to quit)")

    while True:
        try:
            question = input("\nAsk: ").strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break
        if not question:
            continue
        for chunk in run_pipeline(question):
            print_chunk(chunk)


if __name__ == "__main__":
    main()
