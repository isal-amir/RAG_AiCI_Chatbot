import os
import pdfplumber

from sentence_transformers import SentenceTransformer
import chromadb
from chromadb.config import Settings
from chromadb.utils.embedding_functions import SentenceTransformerEmbeddingFunction
from typing import List

# --- Inisialisasi ChromaDB client ---
chroma_client = chromadb.HttpClient(host="localhost", port=8000)
collection_name = "knowledge"
embedding_function = SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")

# Gunakan atau buat koleksi
collection = chroma_client.get_or_create_collection(name=collection_name, embedding_function=embedding_function)


# --- Fungsi split text ---
def split_text(text: str, chunk_size=300, overlap=50) -> List[str]:
    chunks = []
    start = 0
    while start < len(text):
        end = min(len(text), start + chunk_size)
        chunk = text[start:end]
        chunks.append(chunk)
        start += chunk_size - overlap
    return chunks


# --- Fungsi utama untuk parsing PDF dan simpan ke Chroma ---
def add_pdf_to_knowledge(pdf_path: str):
    print(f"[INFO] Memproses file: {pdf_path}")
    all_text = ""

    with pdfplumber.open(pdf_path) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                all_text += text + "\n"

    chunks = split_text(all_text)

    # Buat ID unik per dokumen (bisa juga pakai UUID atau timestamp jika perlu)
    base_id = os.path.splitext(os.path.basename(pdf_path))[0]

    # Tambah ke koleksi
    for idx, chunk in enumerate(chunks):
        collection.add(
            documents=[chunk],
            ids=[f"{base_id}_{idx}"],
            metadatas=[{"source": pdf_path}]
        )

    print(f"[DONE] {len(chunks)} potongan teks ditambahkan ke knowledge base.")
