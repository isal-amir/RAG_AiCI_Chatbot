import os
import chromadb
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction
from openai import OpenAI

# Inisialisasi ChromaDB
chroma_client = chromadb.HttpClient(host="localhost", port=8000)
collection = chroma_client.get_or_create_collection(
    name="knowledge",
    embedding_function=SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
)

# Ambil dokumen yang relevan
def get_relevant_docs(question: str, top_k: int = 3):
    results = collection.query(query_texts=[question], n_results=top_k)
    return results["documents"][0] if results["documents"] else []

# Panggil OpenAI API dengan context
def ask_with_context(question: str, context_docs: list):
    context = "\n\n".join(context_docs)
    prompt = f"""Jawablah pertanyaan di bawah ini berdasarkan informasi yang tersedia.

Context:
{context}

Pertanyaan:
{question}

Jawaban yang relevan dan jelas dalam bahasa Indonesia:"""

    client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    completion = client.chat.completions.create(
        model="gpt-3.5-turbo",
        messages=[{"role": "user", "content": prompt}],
    )

    return completion.choices[0].message.content.strip()
