from core.intent import classify_intent
from core.sql_generator import select_tables, generate_sql, extract_sql
from core.validator import validate_sql, is_safe_prompt
from db.db import run_query
from core.analytics import compute_confidence
from core.explanation import generate_explanation
from core.chart_agent import generate_chart_code
from db.schema import TABLE_DETAILS, RULES
from llm.llm import call_llm
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

MAX_RETRIES = 2

def run_pipeline(question: str) -> dict:
    if not is_safe_prompt(question):
        return {
            "success": False,
            "error": "Destructive query blocked.",
            "question": question,
        }

    intent = classify_intent(question)

    selected_tables = select_tables(question)
    if not selected_tables:
        return {
            "success": False,
            "error": "Unrelated or unrecognised query.",
            "question": question,
        }

    sql = generate_sql(question, selected_tables)

    if not validate_sql(sql):
        return {
            "success": False,
            "error": "Generated SQL failed validation.",
            "sql": sql,
            "question": question,
        }

    df = None
    final_sql = sql

    for attempt in range(MAX_RETRIES):
        try:
            df = run_query(final_sql)
            break
        except Exception as e:
            if attempt == MAX_RETRIES - 1:
                return {
                    "success": False,
                    "error": f"SQL failed after {MAX_RETRIES} attempts: {str(e)}",
                    "sql": final_sql,
                    "question": question,
                }

            dynamic_schema = "\n\n".join([TABLE_DETAILS[t] for t in selected_tables]) + "\n\n" + RULES
            fix_prompt = f"""You are an expert SQLite developer.
The previous SQL query failed with this error: {e}

Bad Query: {final_sql}

Schema:
{dynamic_schema}

Write the corrected SQLite query. Return ONLY the raw SQL code. Do not explain.

Corrected SQL:"""
            final_sql = extract_sql(call_llm(fix_prompt))

    confidence = compute_confidence(df)
    explanation = generate_explanation(question, df, intent)

    chart_code = None
    if len(df) > 1:
        chart_code = generate_chart_code(question, df)

    return {
        "success": True,
        "question": question,
        "intent": intent,
        "sql": final_sql,
        "data": df.head(50).to_dict(orient="records"),
        "columns": list(df.columns),
        "row_count": len(df),
        "explanation": explanation,
        "confidence": confidence,
        "chart_code": chart_code,
    }
