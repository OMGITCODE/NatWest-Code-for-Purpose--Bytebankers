from llm.llm import call_llm

def generate_explanation(query, df, intent):

    sample = df.head(5).to_string()

    prompt = f"""You are a concise business analyst. 
Based ONLY on the data provided below, answer the user's query. 

User Query: {query}
Intent: {intent}

Data Result:
{sample}

Rules:
1. Provide a 3-line summary.
2. Highlight one main factual business insight based ONLY on the numbers.
3. Do not include introductory or concluding remarks.
4. Do not invent numbers that are not in the Data Result.
5. STRICT RULE: Do NOT make subjective judgments (e.g., do not say "higher than expected" or "doing well"). State the facts.

Analysis:"""

    return call_llm(prompt)