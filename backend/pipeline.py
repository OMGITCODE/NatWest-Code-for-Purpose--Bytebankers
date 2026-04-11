from core.intent import classify_intent
from core.sql_generator import generate_sql, extract_sql
from core.validator import validate_sql, is_safe_prompt
from db.db import run_query
from core.analytics import compute_confidence
from core.explanation import generate_explanation
from db.schema import SCHEMA
from llm.llm import call_llm

MAX_RETRIES = 2

def run_pipeline(question: str) -> dict:
    # Guardrail
    if not is_safe_prompt(question):
        return {
            "success": False,
            "error": "Destructive query blocked.",
            "question": question,
        }

    intent = classify_intent(question)
    sql = generate_sql(question, intent)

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
                    "error": f"SQL execution failed after {MAX_RETRIES} attempts: {str(e)}",
                    "sql": final_sql,
                    "question": question,
                }

            fix_prompt = f"""You are an expert SQLite developer.
The previous SQL query failed with this error: {e}

Bad Query: {final_sql}

Schema:
{SCHEMA}

Write the corrected SQLite query. Return ONLY the raw SQL code. Do not explain.

Corrected SQL:"""
            raw = call_llm(fix_prompt)
            final_sql = extract_sql(raw)

    confidence = compute_confidence(df)
    explanation = generate_explanation(question, df, intent)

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
    }
