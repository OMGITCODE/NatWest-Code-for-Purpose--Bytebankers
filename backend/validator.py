import re
VALID_COLUMNS = {
    "orders": ["order_id", "order_date", "customer_id", "region"],
    "order_items": ["order_id", "product_id", "sales", "quantity", "profit"]
}

def validate_sql(sql):
    sql = sql.upper()

    if not sql.startswith("SELECT"):
        return False

    if "DROP" in sql or "DELETE" in sql or "INSERT" in sql:
        return False

    return True

def is_safe_prompt(prompt):
    """Checks if the user's prompt contains destructive keywords."""
    prompt_upper = prompt.upper()
    
    destructive_words = [r"\bDELETE\b", r"\bDROP\b", r"\bUPDATE\b", r"\bINSERT\b", r"\bALTER\b", r"\bTRUNCATE\b"]
    
    for word in destructive_words:
        if re.search(word, prompt_upper):
            return False
            
    return True