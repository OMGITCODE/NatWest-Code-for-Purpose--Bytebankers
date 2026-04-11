import sqlite3
from intent import classify_intent, is_data_question
from sql_generator import generate_sql, extract_sql
from validator import validate_sql, is_safe_prompt  # Added is_safe_prompt
from db import run_query
from analytics import compute_confidence
from explanation import generate_explanation
from schema import SCHEMA
from llm import call_llm


def main():
    print("=== Talk to Data Demo ===")

    while True:
        query = input("\nAsk: ")

        # 🚨 GUARDRAIL: Check for destructive intent before calling the LLM
        if not is_safe_prompt(query):
            print("\n❌ Security Alert: I am a read-only analytics assistant. I am not allowed to modify, delete, or alter data.")
            continue

        intent = classify_intent(query)
        sql = generate_sql(query, intent)
        
        print("\nGenerated SQL:\n", sql)

        if not validate_sql(sql):
            print("❌ Invalid SQL Generated")
            continue

        max_retries = 2
        df = None

        # Self-healing execution loop
        for attempt in range(max_retries):
            try:
                df = run_query(sql)
                break  # Success! Break out of the retry loop
            
            # 🔥 FIX: Catch both pandas errors and standard exceptions
            except Exception as e:
                print(f"⚠️ Execution Error: {e}. Attempting to fix (Attempt {attempt + 1}/{max_retries})...")
                
                # Ask the LLM to fix its mistake
                fix_prompt = f"""You are an expert SQLite developer.
                The previous SQL query failed with this error: {e}

                Bad Query: {sql}

                Schema:
                {SCHEMA}

                Write the corrected SQLite query. Return ONLY the raw SQL code. Do not explain.

                Corrected SQL:"""
                # fix_prompt = f"The following SQL query failed with error: '{e}'.\nQuery: {sql}\nRewrite the query to fix the error using this schema:\n{SCHEMA}\nReturn ONLY the raw SQL code."
                raw_response = call_llm(fix_prompt)
                sql = extract_sql(raw_response)
                
                print("\nFixed SQL:\n", sql)

        if df is None:
            print("❌ Failed to generate valid SQL after retries.")
            continue

        print("\nResult:\n", df.head())

        # Note: Passing the dataframe directly as we fixed in the previous step
        confidence = compute_confidence(df)
        explanation = generate_explanation(query, df, intent)

        print("\nExplanation:\n", explanation)
        print("\nConfidence:", confidence)


if __name__ == "__main__":
    main()