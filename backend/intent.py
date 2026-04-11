def classify_intent(query):
    q = query.lower()

    if "why" in q or "drop" in q or "increase" in q:
        return "why_changed"
    elif "compare" in q or "vs" in q:
        return "compare"
    elif "breakdown" in q:
        return "breakdown"
    elif "summary" in q:
        return "summary"
    else:
        return "general_question"
    
def is_data_question(query):
    keywords = [
        "revenue", "sales", "profit", "region",
        "product", "category", "customer", "order"
    ]

    q = query.lower()

    return any(k in q for k in keywords)