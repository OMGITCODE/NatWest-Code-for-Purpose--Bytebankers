# demo.py (imports section)
import pandas as pd
from intent import classify_intent
from sql_generator import select_tables, generate_sql, extract_sql  # Add select_tables here
from validator import validate_sql, is_safe_prompt
from db import run_query
from analytics import compute_confidence
from explanation import generate_explanation
from schema import TABLE_DETAILS, RULES  # Update schema imports
from llm import call_llm
import matplotlib.pyplot as plt
from chart_agent import generate_chart_code

def main():
    print("=== Talk to Data Demo (Multi-Agent Mode) ===")

    while True:
        query = input("\nAsk: ")

        if not is_safe_prompt(query):
            print("\nSecurity Alert: I am a read-only analytics assistant. I am not allowed to modify, delete, or alter data.")
            continue

        intent = classify_intent(query)
        
        # AGENT 1: Select Tables
        selected_tables = select_tables(query)
        
        # NEW GUARDRAIL: Catch Gibberish / Unrelated Queries
        if not selected_tables:
            print("\nI didn't understand that. Please ask a valid question related to the database.")
            continue
            
        print(f"Router Agent selected tables: {selected_tables}")

        # AGENT 2: Generate SQL
        sql = generate_sql(query, selected_tables)
        print("\nGenerated SQL:\n", sql)

        if not validate_sql(sql):
            print("Invalid SQL Generated")
            continue

        max_retries = 2
        df = None

        for attempt in range(max_retries):
            try:
                df = run_query(sql)
                break 
            except Exception as e:
                print(f"Execution Error: {e}. Attempting to fix (Attempt {attempt + 1}/{max_retries})...")
                
                # Rebuild dynamic schema for the fix prompt
                dynamic_schema = "\n\n".join([TABLE_DETAILS[t] for t in selected_tables]) + "\n\n" + RULES
                
                fix_prompt = f"""You are an expert SQLite developer.
Your previous SQL query failed with this error: {e}

Bad Query: {sql}

This error usually means you hallucinated a table or column that does not exist. 
Read the strict schema below and rewrite the query using ONLY the provided tables and columns.

Schema:
{dynamic_schema}

Return ONLY the raw SQLite code. Do not explain or apologize.

Corrected SQL:"""
                raw_response = call_llm(fix_prompt)
                sql = extract_sql(raw_response)
                
                if not sql:
                    print("LLM returned empty SQL during fix attempt.")
                    
                print("\nFixed SQL:\n", sql)

        if df is None:
            print("Failed to generate valid SQL after retries.")
            continue

        print("\nResult:\n", df.head())

        confidence = compute_confidence(df)
        explanation = generate_explanation(query, df, intent)

        print("\nExplanation:\n", explanation)
        print("\nConfidence:", confidence)
        
        # AGENT 3: AUTO-CHARTING LOGIC
        if len(df) > 1:
            print("\nAgent 3 is generating a chart...")
            chart_code = generate_chart_code(query, df)
            print(chart_code)
            try:
                # Execute the code dynamically. 
                # We pass 'df' and 'plt' in the local scope so the LLM's code can use them!
                local_scope = {'df': df, 'plt': plt}
                exec(chart_code, globals(), local_scope)
            except Exception as e:
                print(f"Could not render chart. Error in LLM code: {e}")
                print(f"Attempted Code:\n{chart_code}")

if __name__ == "__main__":
    main()