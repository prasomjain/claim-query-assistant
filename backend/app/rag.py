import chromadb
from chromadb.utils import embedding_functions
import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

# Configure Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("Warning: GEMINI_API_KEY not found in environment variables.")

# Initialize ChromaDB Client
CHROMA_DATA_PATH = os.path.join(os.path.dirname(__file__), "../chroma_db")
client = chromadb.PersistentClient(path=CHROMA_DATA_PATH)

sentence_transformer_ef = embedding_functions.SentenceTransformerEmbeddingFunction(
    model_name="all-MiniLM-L6-v2"
)

collection = client.get_collection(
    name="claims_collection",
    embedding_function=sentence_transformer_ef
)

def generate_gemini_response(query, context_docs):
    if not GEMINI_API_KEY:
        return "Error: Gemini API key is missing. Please configure it in the backend."

    try:
        model = genai.GenerativeModel('gemini-flash-latest')
        
        context_text = "\n\n".join(context_docs)
        
        prompt = f"""
        You are a helpful insurance claims assistant. Use the following retrieved claims data to answer the user's question.
        If the answer is not in the context, say you don't have that information.
        
        Context Data:
        {context_text}
        
        User Question: {query}
        
        Answer:
        """
        
        # Configure safety settings to avoid blocking medical content
        safety_settings = [
            {
                "category": "HARM_CATEGORY_HARASSMENT",
                "threshold": "BLOCK_NONE"
            },
            {
                "category": "HARM_CATEGORY_HATE_SPEECH",
                "threshold": "BLOCK_NONE"
            },
            {
                "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                "threshold": "BLOCK_NONE"
            },
            {
                "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                "threshold": "BLOCK_NONE"
            },
        ]
        
        response = model.generate_content(prompt, safety_settings=safety_settings)
        
        if response.parts:
            return response.text
        else:
            # Handle blocked response
            if response.prompt_feedback:
                return f"Response blocked. Reason: {response.prompt_feedback}"
            return "Error: Empty response from Gemini."
            
    except Exception as e:
        return f"Error generating response from Gemini: {str(e)}"

def query_rag(user_query: str, n_results: int = 5):
    print(f"Querying RAG for: {user_query}")
    
    # 1. Retrieve relevant documents
    results = collection.query(
        query_texts=[user_query],
        n_results=n_results
    )
    
    documents = results['documents'][0]
    
    # 2. Generate Answer using Gemini
    answer = generate_gemini_response(user_query, documents)
    
    return {
        "answer": answer,
        "context": documents
    }

if __name__ == "__main__":
    # Test
    print(query_rag("Show me denied claims for diabetes"))
