# explanation.py
from llm.llm import call_llm

def generate_explanation(query, df, intent):
    sample = df.head(5).to_string()

    prompt = f"""You are a strict data reporter. 
Read the user's query and the final data result. 
Assume the data result is 100% accurate and already perfectly filtered for the user's query.

User Query: {query}
Data Result:
{sample}

Rules:
1. State the direct answer clearly in one or two sentences based ONLY on the Data Result.
2. Do NOT mention the limitations of the data. 
3. Do NOT explain how the data was filtered.
4. Do NOT use filler words like "The data shows" or "Based on the provided result".

Report:"""

    # The raw completion often starts with a stray ':' after "Report:".
    return call_llm(prompt).lstrip(": \n")