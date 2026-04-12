# chart_agent.py
from llm.llm import call_llm

def generate_chart_code(query, df):
    columns = df.dtypes.to_string()
    sample = df.head(3).to_string()

    prompt = f"""You are an expert Python data visualizer.
Given the user's query and the resulting pandas DataFrame, write Python code using `matplotlib.pyplot` to visualize the data.

User Query: {query}
DataFrame Info:
{columns}
Sample:
{sample}

STRICT RULES:
1. The dataframe is loaded as `df`.
2. Write ONLY valid Python code.
3. End with `plt.show()`.
4. Wrap your code in ```python blocks. Do not explain anything.

Python Code:"""

    raw_response = call_llm(prompt)
    
    # 🔥 STRONGER EXTRACTION: Only grab what is inside the backticks
    if "```python" in raw_response:
        return raw_response.split("```python")[1].split("```")[0].strip()
    elif "```" in raw_response:
        return raw_response.split("```")[1].split("```")[0].strip()
        
    return raw_response.strip()