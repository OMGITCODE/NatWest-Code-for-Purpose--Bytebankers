# sql_generator.py
from llm.llm import call_llm
from db.schema import TABLE_SUMMARIES, TABLE_DETAILS, RULES
import re

def extract_sql(text):
    # (Keep your existing extract_sql function exactly as it is here)
    cleaned = text.strip()
    if cleaned.startswith("```sql"):
        cleaned = cleaned[6:]
    elif cleaned.startswith("```"):
        cleaned = cleaned[3:]
        
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
        
    cleaned = cleaned.strip()

    match = re.search(r"(SELECT .*?;)", cleaned, re.DOTALL | re.IGNORECASE)
    if match:
        return match.group(1).strip()
    
    if "SELECT" in cleaned.upper():
        idx = cleaned.upper().index("SELECT")
        return cleaned[idx:].strip()
    
    return cleaned

# --- AGENT 1: THE ROUTER ---
# def select_tables(query):
#     prompt = f"""You are a strict database routing agent.
# Given the user's query and the list of available tables, output ONLY a comma-separated list of the MINIMUM required tables to answer the query. Do not explain.

# Available Tables:
# {TABLE_SUMMARIES}

# User Query: {query}
# Required Tables:"""

#     response = call_llm(prompt)
    
#     found_tables = []
#     for table_name in TABLE_DETAILS.keys():
#         # Using regex to ensure exact word match so "orders" doesn't trigger on "order_items" accidentally
#         if re.search(rf"\b{table_name}\b", response.lower()):
#             found_tables.append(table_name)
            
#     if not found_tables:
#         found_tables = ["orders", "order_items"]
        
#     return found_tables

# --- AGENT 1: THE ROUTER ---
def select_tables(query):
    prompt = f"""You are a strict database routing agent.
Given the user's query and the list of available tables, output ONLY a comma-separated list of the MINIMUM required tables to answer the query. Do not explain.

CRITICAL RULE: If the user's query is gibberish, a casual greeting (like "hello"), or completely unrelated to banking or stocks, output ONLY the word: NONE

Available Tables:
{TABLE_SUMMARIES}



Examples:
Q: "What is the total balance in the Wealth segment?"
Required Tables: customers, accounts

Q: "dsfsdfsd fsd fsd"
Required Tables: NONE

User Query: {query}
Required Tables:"""

    response = call_llm(prompt)
    
    # Check for the rejection keyword first
    if "NONE" in response.upper():
        return []
    
    found_tables = []
    for table_name in TABLE_DETAILS.keys():
        if re.search(rf"\b{table_name}\b", response.lower()):
            found_tables.append(table_name)
            
    return found_tables

# --- AGENT 2: THE SQL GENERATOR ---
def generate_sql(query, selected_tables):
    
    dynamic_schema_parts = [TABLE_DETAILS[t] for t in selected_tables]
    dynamic_schema = "\n\n".join(dynamic_schema_parts) + "\n\n" + RULES

    prompt = f"""You are an expert SQLite data analyst.
Given the database schema below, write a valid SQLite query to answer the user's question.

STRICT RULES:
1. ONLY use the tables provided in the schema. 
2. Do NOT invent tables. (e.g., if there is no 'customers' table, find customer data in the 'orders' table).
3. Return ONLY the raw SQL code. Do not wrap it in markdown block quotes like ```sql. Do not explain.

Schema:
{dynamic_schema}

Examples:
Q: What is the total revenue by region?
A: SELECT o.region, SUM(i.sales) as total_revenue FROM orders o JOIN order_items i ON o.order_id = i.order_id GROUP BY o.region ORDER BY total_revenue DESC;

User Question: {query}
A:"""

    response = call_llm(prompt)
    sql = extract_sql(response)
    return sql