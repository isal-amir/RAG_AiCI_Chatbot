import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))  # Tambahkan root project path


from fastapi import FastAPI
from pydantic import BaseModel # dipake untuk validasi data input. ketika ada int akan dia ubah jadi int
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load variabel lingkungan dari .env
load_dotenv()

# Import fungsi utama
from ChromaDB.utils import get_relevant_docs, ask_with_context
from ChromaDB.upload_api import router as upload_router  # gunakan router

app = FastAPI()

# Tambahkan CORS middleware (untuk bisa diakses dari frontend)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # ubah jika perlu
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Tambahkan router upload ke /upload-pdf
app.include_router(upload_router)

# Schema input dari frontend
class AskRequest(BaseModel):
    question: str

# Endpoint tanya-jawab
@app.post("/ask/")
async def ask(request: AskRequest):
    question = request.question
    relevant_docs = get_relevant_docs(question)
    response = ask_with_context(question, relevant_docs)
    return {"answer": response}
