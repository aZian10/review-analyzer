from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import FileResponse
from services import ReviewService
import json
import os

router = APIRouter()
service = ReviewService()

UPLOAD_DIR = "uploads"
EXPORT_DIR = "exports"

os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(EXPORT_DIR, exist_ok=True)


@router.post("/upload")
async def upload_files(
    files: list[UploadFile] = File(...),
    mode: str = Form("single"),
):
    if not files:
        raise HTTPException(status_code=400, detail="No files provided")

    result = await service.handle_upload(files, mode)
    return result


@router.post("/analyze")
async def analyze_reviews(data: dict):
    optimize = data.get("optimize", False)
    file_ids = data.get("file_ids", [])

    if not file_ids:
        raise HTTPException(status_code=400, detail="No file IDs provided")

    result = await service.run_analysis(file_ids, optimize)
    return result


@router.post("/export")
async def export_results(data: dict):
    export_format = data.get("format", "excel")
    file_ids = data.get("file_ids", [])

    if not file_ids:
        raise HTTPException(status_code=400, detail="No file IDs provided")

    result = await service.export_results(file_ids, export_format)
    return result


@router.get("/stats")
async def get_stats():
    stats = service.get_statistics()
    return stats


@router.get("/download/{filename}")
async def download_file(filename: str):
    filepath = os.path.join(EXPORT_DIR, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(filepath, filename=filename)
