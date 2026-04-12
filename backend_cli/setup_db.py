import sqlite3
import pandas as pd

# Load CSV
# df = pd.read_csv("superstore.csv")
df = pd.read_csv("superstore.csv", encoding="latin1")

# Connect DB
conn = sqlite3.connect("superstore.db")

# Create tables

# Orders table
orders = df[["Order ID", "Order Date", "Customer ID", "Region"]].drop_duplicates()
orders.columns = ["order_id", "order_date", "customer_id", "region"]
orders.to_sql("orders", conn, if_exists="replace", index=False)

# Order Items
order_items = df[["Order ID", "Product ID", "Sales", "Quantity", "Profit"]]
order_items.columns = ["order_id", "product_id", "sales", "quantity", "profit"]
order_items.to_sql("order_items", conn, if_exists="replace", index=False)

# Products
products = df[["Product ID", "Product Name", "Category"]].drop_duplicates()
products.columns = ["product_id", "product_name", "category_name"]
products.to_sql("products", conn, if_exists="replace", index=False)

conn.close()

print("✅ Database created successfully")