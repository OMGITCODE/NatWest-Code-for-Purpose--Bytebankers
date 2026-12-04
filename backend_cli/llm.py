from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
import torch
import warnings
warnings.filterwarnings("ignore")
# MODEL_NAME = "mistralai/Mistral-7B-Instruct-v0.1"
MODEL_NAME = "Qwen/Qwen2.5-Coder-7B-Instruct"
# 4-bit config
# bnb_config = BitsAndBytesConfig(
#     load_in_4bit=True,
#     bnb_4bit_compute_dtype=torch.float16,
#     bnb_4bit_use_double_quant=True,
#     bnb_4bit_quant_type="nf4"
# )

tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

model = AutoModelForCausalLM.from_pretrained(
    MODEL_NAME,
    # quantization_config=bnb_config,
    device_map="auto"
)

def call_llm(prompt):
    # Qwen2.5-Instruct is trained on its chat format. Sent as raw text, it doesn't
    # know where its answer ends: it rambles on, and on longer results it can get
    # stuck repeating one token. Wrapping the prompt as a user turn fixes both.
    chat_text = tokenizer.apply_chat_template(
        [{"role": "user", "content": prompt}],
        tokenize=False,
        add_generation_prompt=True,
    )

    # Send inputs to wherever device_map="auto" put the model (GPU if present, else CPU).
    inputs = tokenizer(chat_text, return_tensors="pt").to(model.device)

    outputs = model.generate(
        **inputs,
        max_new_tokens=150,
        do_sample=False,  # 🔥 deterministic
        eos_token_id=tokenizer.eos_token_id
    )

    # Decode only the newly generated tokens, so the prompt is never echoed back.
    new_tokens = outputs[0][inputs["input_ids"].shape[1]:]
    return tokenizer.decode(new_tokens, skip_special_tokens=True).strip()