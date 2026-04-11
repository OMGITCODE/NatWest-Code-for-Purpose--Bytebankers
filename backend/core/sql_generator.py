from llm.llm import call_llm
from db.schema import SCHEMA
import re

def extract_sql(text):
    # First, strip common markdown code block artifacts
    cleaned = text.strip()
    if cleaned.startswith("```sql"):
        cleaned = cleaned[6:]
    elif cleaned.startswith("```"):
        cleaned = cleaned[3:]
        
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
        
    cleaned = cleaned.strip()

    # Try to find SELECT ... ;
    match = re.search(r"(SELECT .*?;)", cleaned, re.DOTALL | re.IGNORECASE)
    
    if match:
        return match.group(1).strip()
    
    # fallback: take first SELECT block
    if "SELECT" in cleaned.upper():
        # Using upper() to find the index safely regardless of case
        idx = cleaned.upper().index("SELECT")
        return cleaned[idx:].strip()
    
    return cleaned

def generate_sql(query, intent):

    prompt = f"""You are an expert SQLite data analyst.
Given the database schema below, write a valid SQLite query to answer the user's question.
Return ONLY the raw SQL code. Do not wrap it in markdown block quotes like ```sql. Do not explain.

Schema:
{SCHEMA}

Examples:
Q: What is the total revenue by region?
A: SELECT o.region, SUM(i.sales) as total_revenue FROM orders o JOIN order_items i ON o.order_id = i.order_id GROUP BY o.region ORDER BY total_revenue DESC;

Q: Who are the top 3 customers by profit?
A: SELECT o.customer_name, SUM(i.profit) as total_profit FROM orders o JOIN order_items i ON o.order_id = i.order_id GROUP BY o.customer_name ORDER BY total_profit DESC LIMIT 3;

User Question: {query}
A:"""

    response = call_llm(prompt)

    # 🔥 Extract only SQL part
    sql = extract_sql(response)

    return sql