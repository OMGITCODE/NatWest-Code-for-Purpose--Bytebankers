# schema.py

SCHEMA = """
Table: orders
- order_id (TEXT): e.g., 'CA-2013-152156'
- order_date (TEXT): Date in 'DD-MM-YYYY' format (e.g., '15-01-2025')
- ship_mode (TEXT): e.g., 'Second Class', 'Standard Class', 'First Class'
- customer_name (TEXT): e.g., 'Claire Gute'
- segment (TEXT): 'Consumer', 'Corporate', 'Home Office'
- region (TEXT): 'South', 'West', 'East', 'Central'

Table: order_items
- order_id (TEXT): Foreign key joining to orders.order_id
- category (TEXT): 'Furniture', 'Office Supplies', 'Technology'
- product_name (TEXT)
- sales (REAL): e.g., 261.96
- quantity (INTEGER): e.g., 2
- profit (REAL): e.g., 41.91

Metrics:
- Revenue is the sum of the sales column.
- Profit is the sum of the profit column.

Rules for Queries:
- order_date is a string. To filter by year, use LIKE (e.g., order_date LIKE '%2025').
- Always ensure table aliases used in the SELECT or WHERE clauses are defined in the FROM or JOIN clauses.
"""