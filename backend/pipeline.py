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

import io
import base64

def run_pipeline(question: str):
    if not is_safe_prompt(question):
        yield {"success": False, "error": "Destructive query blocked.", "question": question}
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
        yield {"success": False, "error": "Generated SQL failed validation.", "sql": sql, "question": question}
        return

    yield {"step": "sql", "sql": sql}
    
    df = None
    final_sql = sql

    yield {"step": "message", "message": "Executing query..."}
    for attempt in range(MAX_RETRIES):
        try:
            df = run_query(final_sql)
            break
        except Exception as e:
            if attempt == MAX_RETRIES - 1:
                yield {"success": False, "error": f"SQL failed after {MAX_RETRIES} attempts: {str(e)}", "sql": final_sql, "question": question}
                return

            yield {"step": "message", "message": f"Query failed on attempt {attempt+1}, asking LLM to correct..."}
            dynamic_schema = "\n\n".join([TABLE_DETAILS[t] for t in selected_tables]) + "\n\n" + RULES
            fix_prompt = f"""You are an expert SQLite developer.
The previous SQL query failed with this error: {e}

Bad Query: {final_sql}

Schema:
{dynamic_schema}

Write the corrected SQLite query. Return ONLY the raw SQL code. Do not explain.

Corrected SQL:"""
            final_sql = extract_sql(call_llm(fix_prompt))
            yield {"step": "sql", "sql": final_sql}

    yield {"step": "data", "data": df.head(50).to_dict(orient="records"), "columns": list(df.columns), "row_count": len(df)}
    
    yield {"step": "message", "message": "Formulating explanation..."}
    confidence = compute_confidence(df)
    explanation = generate_explanation(question, df, intent)
    yield {"step": "explanation", "explanation": explanation, "confidence": confidence}

    if len(df) > 1:
        yield {"step": "message", "message": "Generating chart..."}
        chart_code = generate_chart_code(question, df)
        if chart_code:
            try:
                # Remove plt.show() so it doesn't block or clear prematurely
                exec_code = chart_code.replace("plt.show()", "")
                
                # Clear previous state
                plt.clf()
                plt.cla()
                
                # Create namespace for execution
                namespace = {"df": df.copy(), "plt": plt}
                exec(exec_code, namespace)
                
                # Save plot to buffer
                buf = io.BytesIO()
                plt.savefig(buf, format='png', bbox_inches='tight', dpi=150)
                plt.close()
                buf.seek(0)
                
                chart_base64 = "data:image/png;base64," + base64.b64encode(buf.read()).decode('utf-8')
                yield {"step": "chart", "chart_code": chart_code, "chart_base64": chart_base64}
            except Exception as e:
                yield {"step": "message", "message": f"Warning: Chart generation failed ({str(e)})"}

    yield {"step": "completed", "success": True, "question": question}
