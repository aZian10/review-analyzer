import os
import json
import time
import uuid
import shutil
from pathlib import Path
from fastapi import UploadFile
from excel import ExcelHandler
from analyzer import ReviewAnalyzer
from translator import Translator

UPLOAD_DIR = "uploads"
EXPORT_DIR = "exports"


class ReviewService:
    def __init__(self):
        self.excel_handler = ExcelHandler()
        self.analyzer = ReviewAnalyzer()
        self.translator = Translator()
        self.uploaded_files = {}
        self.analyzed_reviews = []
        self.stats = {
            "total_files": 0,
            "total_reviews": 0,
            "total_tokens": 0,
            "optimized_tokens": 0,
            "total_cost": 0.0,
            "savings_percent": 0.0,
        }

    async def handle_upload(self, files: list[UploadFile], mode: str):
        file_ids = []
        total_reviews = 0

        for file in files:
            file_id = str(uuid.uuid4())
            ext = Path(file.filename).suffix if file.filename else ".xlsx"
            save_path = os.path.join(UPLOAD_DIR, f"{file_id}{ext}")

            content = await file.read()
            with open(save_path, "wb") as f:
                f.write(content)

            reviews = self.excel_handler.read_reviews(save_path)

            self.uploaded_files[file_id] = {
                "filename": file.filename or "unknown",
                "path": save_path,
                "reviews": reviews,
                "review_count": len(reviews),
            }

            total_reviews += len(reviews)
            file_ids.append(file_id)

        self.stats["total_files"] = len(self.uploaded_files)
        self.stats["total_reviews"] = total_reviews

        return {
            "success": True,
            "file_ids": file_ids,
            "total_files": len(file_ids),
            "total_reviews": total_reviews,
        }

    async def run_analysis(self, file_ids: list[str], optimize: bool):
        all_reviews = []
        for fid in file_ids:
            if fid in self.uploaded_files:
                all_reviews.extend(self.uploaded_files[fid]["reviews"])

        if not all_reviews:
            return {"success": False, "error": "No reviews found for given file IDs"}

        self.analyzed_reviews = []
        total_tokens = 0
        optimized_tokens = 0

        for idx, review in enumerate(all_reviews):
            review_text = review.get("review", "") or review.get("text", "") or ""
            if not review_text:
                continue

            raw_tokens = self.analyzer.count_tokens(review_text)
            total_tokens += raw_tokens

            if optimize:
                translated = self.translator.translate(review_text)
                translated_tokens = self.analyzer.count_tokens(translated)
                optimized_tokens += translated_tokens
                result = self.analyzer.analyze(translated, idx)
            else:
                optimized_tokens += raw_tokens
                result = self.analyzer.analyze(review_text, idx)

            self.analyzed_reviews.append(
                {
                    "id": idx,
                    "review": review_text,
                    "error_type": result.get("error_type", ""),
                    "component": result.get("component", ""),
                    "severity": result.get("severity", ""),
                    "summary": result.get("summary", ""),
                    "tokens": optimized_tokens if optimize else raw_tokens,
                    "optimized": optimize,
                }
            )

            self.stats["total_tokens"] = total_tokens
            self.stats["optimized_tokens"] = optimized_tokens

        if total_tokens > 0:
            savings = max(0, total_tokens - optimized_tokens)
            self.stats["savings_percent"] = round((savings / total_tokens) * 100, 2)
        else:
            self.stats["savings_percent"] = 0.0

        cost_per_token = 0.000002
        self.stats["total_cost"] = round(optimized_tokens * cost_per_token, 6)

        return {
            "success": True,
            "total_reviews": len(self.analyzed_reviews),
            "total_tokens": total_tokens,
            "optimized_tokens": optimized_tokens,
            "savings_percent": self.stats["savings_percent"],
            "cost": self.stats["total_cost"],
            "reviews": self.analyzed_reviews,
        }

    async def export_results(self, file_ids: list[str], export_format: str):
        if not self.analyzed_reviews:
            return {"success": False, "error": "No analyzed data to export"}

        timestamp = int(time.time())
        filename = f"review_analysis_{timestamp}"

        if export_format == "excel":
            filepath = os.path.join(EXPORT_DIR, f"{filename}.xlsx")
            self.excel_handler.write_results(filepath, self.analyzed_reviews)
        elif export_format == "json":
            filepath = os.path.join(EXPORT_DIR, f"{filename}.json")
            with open(filepath, "w", encoding="utf-8") as f:
                json.dump(
                    {
                        "exported_at": timestamp,
                        "total_reviews": len(self.analyzed_reviews),
                        "reviews": self.analyzed_reviews,
                    },
                    f,
                    indent=2,
                    ensure_ascii=False,
                )
        else:
            return {"success": False, "error": "Unsupported export format"}

        return {
            "success": True,
            "filename": os.path.basename(filepath),
            "filepath": filepath,
            "format": export_format,
        }

    def get_statistics(self):
        monthly_cost = self.stats["total_cost"] * 20
        return {
            "total_files": self.stats["total_files"],
            "total_reviews": self.stats["total_reviews"],
            "total_tokens": self.stats["total_tokens"],
            "optimized_tokens": self.stats["optimized_tokens"],
            "savings_percent": self.stats["savings_percent"],
            "total_cost": self.stats["total_cost"],
            "monthly_cost": round(monthly_cost, 4),
        }
