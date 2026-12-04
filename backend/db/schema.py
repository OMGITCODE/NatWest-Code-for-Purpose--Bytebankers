# # schema.py

# # Used by Agent 1 (Router) to pick the right tables without getting bogged down in columns.
# TABLE_SUMMARIES = """
# - orders: Contains order metadata, shipping details, customer names, segments, and regions.
# - order_items: Contains product categories, individual item sales, quantities, and profit per order.
# """

# # Used by Agent 2 (SQL Generator) to get specific column details only for the chosen tables.
# TABLE_DETAILS = {
#     "orders": """Table: orders
# - order_id (TEXT): e.g., 'CA-2013-152156'
# - order_date (TEXT): Date in 'DD-MM-YYYY' format (e.g., '15-01-2025')
# - ship_mode (TEXT): e.g., 'Second Class', 'Standard Class', 'First Class'
# - customer_name (TEXT): e.g., 'Claire Gute'
# - segment (TEXT): 'Consumer', 'Corporate', 'Home Office'
# - region (TEXT): 'South', 'West', 'East', 'Central'""",

#     "order_items": """Table: order_items
# - order_id (TEXT): Foreign key joining to orders.order_id
# - category (TEXT): 'Furniture', 'Office Supplies', 'Technology'
# - product_name (TEXT)
# - sales (REAL): e.g., 261.96
# - quantity (INTEGER): e.g., 2
# - profit (REAL): e.g., 41.91"""
# }

# # Applied to the bottom of the SQL prompt no matter which tables are picked.
# RULES = """
# Metrics:
# - Revenue is the sum of the sales column.
# - Profit is the sum of the profit column.

# Rules for Queries:
# - order_date is a string. To filter by year, use LIKE (e.g., order_date LIKE '%2025').
# - Always ensure table aliases used in the SELECT or WHERE clauses are defined in the FROM or JOIN clauses.
# """


# # schema.py

# # Used by Agent 1 (Router)
# TABLE_SUMMARIES = """
# - customers: Contains customer names, their segment (Retail, Wealth, Corporate), and join dates.
# - branches: Contains branch names and geographical regions.
# - accounts: Contains account balances, account types (Savings, Checking), and links customers to branches.
# - transactions: Contains individual deposit (Credit) and withdrawal (Debit) amounts with dates.
# """

# # Used by Agent 2 (SQL Generator)
# TABLE_DETAILS = {
#     "customers": """Table: customers
# - customer_id (TEXT): Primary Key, e.g., 'C001'
# - full_name (TEXT): e.g., 'Alice Johnson'
# - customer_segment (TEXT): 'Retail', 'Wealth', 'Corporate'
# - join_date (TEXT): 'DD-MM-YYYY'""",

#     "branches": """Table: branches
# - branch_id (TEXT): Primary Key, e.g., 'B01'
# - branch_name (TEXT): e.g., 'London Central'
# - region (TEXT): 'South', 'North', 'Scotland'""",

#     "accounts": """Table: accounts
# - account_id (TEXT): Primary Key, e.g., 'A1001'
# - customer_id (TEXT): Foreign key to customers.customer_id
# - branch_id (TEXT): Foreign key to branches.branch_id
# - account_type (TEXT): 'Checking', 'Savings', 'Credit'
# - current_balance (REAL): e.g., 250000.00""",

#     "transactions": """Table: transactions
# - transaction_id (TEXT): Primary Key
# - account_id (TEXT): Foreign key to accounts.account_id
# - transaction_date (TEXT): 'DD-MM-YYYY'
# - transaction_type (TEXT): 'Credit' (money in), 'Debit' (money out)
# - amount (REAL): e.g., 5000.00"""
# }

# RULES = """
# Rules for Queries:
# - Dates are stored as strings in 'DD-MM-YYYY' format. To filter by year or month, use LIKE (e.g., transaction_date LIKE '%2025').
# - Always ensure table aliases used in the SELECT or WHERE clauses are explicitly defined in the FROM or JOIN clauses.
# - If asked for "Total Deposits", look for transaction_type = 'Credit'.
# - If asked for "Total Withdrawals", look for transaction_type = 'Debit'.
# """


# schema.py

# --- AGENT 1: ROUTER SUMMARY ---
TABLE_SUMMARIES = """
- customers: Customer demographics, segments (Retail/Wealth), and risk scores.
- branches: Branch locations, cities, and regions.
- employees: Internal bank staff, roles, salaries, and which branch they work at.
- accounts: Daily banking accounts (Checking/Savings), balances, and statuses.
- transactions: Individual deposits (Credit) and withdrawals (Debit) with merchant data.
- loans: Customer mortgages and personal loans, interest rates, and remaining balances.
- credit_cards: Customer credit card limits, tiers, and outstanding debt.
- investment_portfolios: Customer wealth management, risk profiles, and total portfolio value.
- stocks_held: Specific stock tickers and shares held inside investment portfolios.
- support_tickets: Customer service complaints, lost cards, and issue resolution times.
"""

# --- AGENT 2: SQL DETAILS ---
TABLE_DETAILS = {
    "customers": "Table: customers\n- customer_id (TEXT)\n- full_name (TEXT)\n- segment (TEXT): 'Retail', 'Wealth'\n- join_date (TEXT)\n- risk_score (INTEGER)",
    "branches": "Table: branches\n- branch_id (TEXT)\n- branch_name (TEXT)\n- city (TEXT)\n- region (TEXT)",
    "employees": "Table: employees\n- employee_id (TEXT)\n- full_name (TEXT)\n- role (TEXT)\n- branch_id (TEXT)\n- salary (REAL)",
    "accounts": "Table: accounts\n- account_id (TEXT)\n- customer_id (TEXT)\n- branch_id (TEXT)\n- type (TEXT): 'Checking', 'Savings'\n- balance (REAL)\n- status (TEXT)",
    "transactions": "Table: transactions\n- transaction_id (TEXT)\n- account_id (TEXT)\n- t_date (TEXT): 'DD-MM-YYYY'\n- t_type (TEXT): 'Credit', 'Debit'\n- amount (REAL)\n- merchant (TEXT)",
    "loans": "Table: loans\n- loan_id (TEXT)\n- customer_id (TEXT)\n- type (TEXT): 'Mortgage', 'Personal'\n- principal (REAL)\n- interest_rate (REAL)\n- remaining_balance (REAL)",
    "credit_cards": "Table: credit_cards\n- card_id (TEXT)\n- customer_id (TEXT)\n- card_tier (TEXT)\n- credit_limit (REAL)\n- outstanding_balance (REAL)",
    "investment_portfolios": "Table: investment_portfolios\n- portfolio_id (TEXT)\n- customer_id (TEXT)\n- risk_profile (TEXT)\n- total_value (REAL)",
    "stocks_held": "Table: stocks_held\n- holding_id (TEXT)\n- portfolio_id (TEXT)\n- ticker (TEXT)\n- shares (INTEGER)\n- avg_buy_price (REAL)",
    "support_tickets": "Table: support_tickets\n- ticket_id (TEXT)\n- customer_id (TEXT)\n- issue_type (TEXT)\n- status (TEXT): 'Open', 'Closed'\n- resolution_days (INTEGER)"
}

# RULES = """
# Rules for Queries:
# - Dates are stored as strings in 'DD-MM-YYYY' format. Use LIKE '%YYYY' for years.
# - Always ensure table aliases used in SELECT/WHERE are defined in FROM/JOIN.
# - To link customers to their stocks, you MUST join customers -> investment_portfolios -> stocks_held.
# """

RULES = """
Rules for Queries:
- Dates are stored as strings in 'DD-MM-YYYY' format. 
- To filter by year, use LIKE '%YYYY' (e.g., LIKE '%2025').
- To filter by month and year, use LIKE '%-MM-YYYY' (e.g., LIKE '%-01-2025' for January 2025).
- To group by month, use substr(date_column, 4, 2) for the month and substr(date_column, 7, 4) for the year.
- Never use strftime() or date() on these columns: they are not ISO dates and those functions return NULL.
- Always ensure table aliases used in SELECT/WHERE are defined in FROM/JOIN.
- To link customers to their stocks, you MUST join customers -> investment_portfolios -> stocks_held.
"""