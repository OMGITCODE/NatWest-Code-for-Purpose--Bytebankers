import base64
import logging

from core.intent import classify_intent
from core.sql_generator import select_tables, generate_sql, extract_sql
from core.validator import validate_sql, is_safe_prompt
from db.db import run_query
from core.analytics import compute_confidence
from core.explanation import generate_explanation
from core.chart_agent import generate_chart_spec, render_chart_png
from db.schema import TABLE_DETAILS, RULES
from llm.llm import call_llm

logger = logging.getLogger("talk_to_data.pipeline")

# How many times the self-healing loop may ask the LLM to correct failing SQL.
MAX_FIX_ATTEMPTS = 2

REPHRASE_MESSAGE = "I couldn't build a working query for that question. Please try rephrasing it."


def _fix_sql(bad_sql, error, selected_tables):
    dynamic_schema = "\n\n".join(TABLE_DETAILS[t] for t in selected_tables) + "\n\n" + RULES
    fix_prompt = f"""You are an expert SQLite developer.
The previous SQL query failed with this error: {error}

Bad Query: {bad_sql}

This error usually means a table or column was used that does not exist.
Rewrite the query using ONLY the tables and columns in the schema below.

Schema:
{dynamic_schema}

Write the corrected SQLite query. Return ONLY the raw SQL code. Do not explain.

Corrected SQL:"""
    return extract_sql(call_llm(fix_prompt))


def run_pipeline(question: str):
    if not is_safe_prompt(question):
        yield {"success": False, "error": "I'm a read-only analytics assistant, so I can't change or delete data.", "question": question}
        return

    yield {"step": "message", "message": "Classifying intent..."}
    intent = classify_intent(question)
    yield {"step": "intent", "intent": intent}

    yield {"step": "message", "message": "Selecting tables..."}
    selected_tables = select_tables(question)
    if not selected_tables:
        yield {"success": False, "error": "Unrelated or unrecognised query.", "question": question}
        return

    yield {"step": "message", "message": "Generating SQL..."}
    sql = generate_sql(question, selected_tables)

    if not validate_sql(sql):
        logger.warning("Generated SQL failed validation: %s", sql)
        yield {"success": False, "error": "Generated SQL failed validation.", "sql": sql, "question": question}
        return

    yield {"step": "sql", "sql": sql}

    df = None
    yield {"step": "message", "message": "Executing query..."}
    for attempt in range(MAX_FIX_ATTEMPTS + 1):
        try:
            df = run_query(sql)
            break
        except Exception as e:
            logger.warning("SQL attempt %d failed: %s | SQL: %s", attempt + 1, e, sql)
            if attempt == MAX_FIX_ATTEMPTS:
                yield {"success": False, "error": REPHRASE_MESSAGE, "sql": sql, "question": question}
                return

            yield {"step": "message", "message": f"Query failed on attempt {attempt + 1}, asking LLM to correct..."}
            sql = _fix_sql(sql, e, selected_tables)

            # Corrected SQL gets exactly the same safety check as the first attempt.
            if not validate_sql(sql):
                logger.warning("Corrected SQL failed validation: %s", sql)
                yield {"success": False, "error": "Generated SQL failed validation.", "sql": sql, "question": question}
                return
            yield {"step": "sql", "sql": sql}

    yield {"step": "data", "data": df.head(50).to_dict(orient="records"), "columns": list(df.columns), "row_count": len(df)}

    yield {"step": "message", "message": "Formulating explanation..."}
    confidence = compute_confidence(df)
    explanation = generate_explanation(question, df, intent)
    yield {"step": "explanation", "explanation": explanation, "confidence": confidence}

    if len(df) > 1:
        yield {"step": "message", "message": "Generating chart..."}
        try:
            spec = generate_chart_spec(question, df)
            if spec:
                png = render_chart_png(spec, df)
                chart_base64 = "data:image/png;base64," + base64.b64encode(png).decode("utf-8")
                yield {"step": "chart", "chart_spec": spec, "chart_base64": chart_base64}
        except Exception as e:
            logger.warning("Chart generation failed: %s", e)
            yield {"step": "message", "message": "Chart could not be generated for this result."}

    yield {"step": "completed", "success": True, "question": question}
