from fastapi import APIRouter, UploadFile, File
import shutil
from ChromaDB.knowledge_loader import add_pdf_to_knowledge
import os
import sys
sys.path.append(os.path.dirname(os.path.dirname(__file__)))  # Tambahkan root project path


router = APIRouter()

@router.post("/upload-pdf/")
async def upload_pdf(file: UploadFile = File(...)):
    os.makedirs("./temp", exist_ok=True)
    file_location = f"./temp/{file.filename}"

    with open(file_location, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        os.environ["CHROMA_DB_IMPL"] = "duckdb"
        os.environ["CHROMA_DB_DIR"] = "./.chromadb"
        add_pdf_to_knowledge(file_location)
        return {"status": "success", "filename": file.filename}
    except Exception as e:
        return {"status": "error", "detail": str(e)}
