import pandas as pd
import os
from pathlib import Path


class ExcelHandler:
    def __init__(self):
        self.required_columns = ["review", "text"]
        self.output_columns = [
            "id",
            "review",
            "error_type",
            "component",
            "severity",
            "summary",
            "tokens",
            "optimized",
        ]

    def read_reviews(self, filepath: str) -> list[dict]:
        ext = Path(filepath).suffix.lower()

        try:
            if ext == ".csv":
                df = pd.read_csv(filepath)
            else:
                df = pd.read_excel(filepath, engine="openpyxl")
        except Exception as e:
            return [{"error": f"Failed to read file: {str(e)}"}]

        df.columns = [c.strip().lower() for c in df.columns]

        review_col = self._detect_review_column(df)
        if not review_col:
            return [{"error": "No review column found. Expected: 'review' or 'text'"}]

        df = df.dropna(subset=[review_col])
        df[review_col] = df[review_col].astype(str)

        reviews = []
        for _, row in df.iterrows():
            entry = {
                "review": row[review_col],
                "row": _,
            }
            for col in df.columns:
                if col != review_col:
                    entry[col] = row[col]
            reviews.append(entry)

        return reviews

    def _detect_review_column(self, df: pd.DataFrame) -> str | None:
        for col in self.required_columns:
            if col in df.columns:
                return col
        for col in df.columns:
            if "review" in col or "comment" in col or "feedback" in col:
                return col
        return None

    def write_results(self, filepath: str, reviews: list[dict]) -> str:
        df = pd.DataFrame(reviews)

        available_cols = [c for c in self.output_columns if c in df.columns]
        extra_cols = [c for c in df.columns if c not in self.output_columns]
        final_cols = available_cols + extra_cols

        df = df[final_cols]
        df.to_excel(filepath, index=False, engine="openpyxl")

        return filepath
