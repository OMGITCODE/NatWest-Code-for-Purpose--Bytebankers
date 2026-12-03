import re
# VALID_COLUMNS = {
#     "orders": ["order_id", "order_date", "customer_id", "region"],
#     "order_items": ["order_id", "product_id", "sales", "quantity", "profit"]
# }

# VALID_COLUMNS = {
#     "customers": ["customer_id", "full_name", "customer_segment", "join_date"],
#     "branches": ["branch_id", "branch_name", "region"],
#     "accounts": ["account_id", "customer_id", "branch_id", "account_type", "current_balance"],
#     "transactions": ["transaction_id", "account_id", "transaction_date", "transaction_type", "amount"]
# }

VALID_COLUMNS = {
    "customers": ["customer_id", "full_name", "segment", "join_date", "risk_score"],
    "branches": ["branch_id", "branch_name", "city", "region"],
    "employees": ["employee_id", "full_name", "role", "branch_id", "salary"],
    "accounts": ["account_id", "customer_id", "branch_id", "type", "balance", "status"],
    "transactions": ["transaction_id", "account_id", "t_date", "t_type", "amount", "merchant"],
    "loans": ["loan_id", "customer_id", "type", "principal", "interest_rate", "remaining_balance"],
    "credit_cards": ["card_id", "customer_id", "card_tier", "credit_limit", "outstanding_balance"],
    "investment_portfolios": ["portfolio_id", "customer_id", "risk_profile", "total_value"],
    "stocks_held": ["holding_id", "portfolio_id", "ticker", "shares", "avg_buy_price"],
    "support_tickets": ["ticket_id", "customer_id", "issue_type", "status", "resolution_days"]
}

# Statements that change data or the database itself. Checked as whole words,
# so a column like "updated_at" does not trip the check. (The connection is also
# opened read-only in db.py, so this is a second line of defence, not the only one.)
FORBIDDEN_SQL = re.compile(
    r"\b(DROP|DELETE|INSERT|UPDATE|ALTER|TRUNCATE|CREATE|ATTACH|DETACH|PRAGMA|VACUUM|REINDEX)\b",
    re.IGNORECASE,
)


def validate_sql(sql):
    """Allow a single read-only SELECT (optionally starting with a WITH clause)."""
    if not sql:
        return False

    statement = sql.strip().rstrip(";").strip()

    if not re.match(r"^(SELECT|WITH)\b", statement, re.IGNORECASE):
        return False

    # A semicolon left inside means more than one statement.
    if ";" in statement:
        return False

    if FORBIDDEN_SQL.search(statement):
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