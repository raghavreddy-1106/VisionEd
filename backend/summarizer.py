import warnings
warnings.filterwarnings("ignore")

from transformers import T5Tokenizer, T5ForConditionalGeneration

model_name = "t5-small"
try:
    tokenizer = T5Tokenizer.from_pretrained(model_name)
    model = T5ForConditionalGeneration.from_pretrained(model_name)
except Exception as e:
    print(f"Failed to load local T5 Summarizer model: {e}")
    model = None
    tokenizer = None


def simplify_text_basic(text: str) -> str:
    """Fallback text simplification if model is unavailable."""
    sentences = text.split('.')
    brief = '. '.join(sentences[:3]) + ('.' if len(sentences) > 0 else '')
    return f"Simplified overview: {brief}"

def simplify_text(text: str) -> str:
    """Simplify and summarize complex educational text into student-friendly explanations."""
    if not text.strip():
        return ""
    
    if model is None or tokenizer is None:
        print("Model not loaded, using fallback.")
        return simplify_text_basic(text)
    
    # T5 requires the prefix "summarize: " 
    text = "summarize: " + text
    
    # Chunk text to avoid token limits. T5-small max length is 512
    max_chunk = 1500 # characters as a proxy for tokens
    chunks = [text[i:i + max_chunk] for i in range(0, len(text), max_chunk)]
    
    simplified_parts = []
    
    try:
        for chunk in chunks:
            if len(chunk.split()) < 20:
                simplified_parts.append(chunk.replace("summarize: ", ""))
                continue
                
            input_ids = tokenizer.encode(chunk, return_tensors="pt", max_length=512, truncation=True)
            
            # Generate summary
            summary_ids = model.generate(
                input_ids,
                max_length=150, 
                min_length=30, 
                length_penalty=2.0, 
                num_beams=4, 
                early_stopping=True
            )
            
            summary = tokenizer.decode(summary_ids[0], skip_special_tokens=True)
            simplified_parts.append(summary)
            
        return " ".join(simplified_parts)
    except Exception as e:
        print(f"Summarization error: {e}")
        return simplify_text_basic(text.replace("summarize: ", ""))
