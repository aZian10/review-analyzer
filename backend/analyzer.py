import os
import json
import random
import tiktoken

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")


class ReviewAnalyzer:
    def __init__(self):
        self.encoding = tiktoken.get_encoding("cl100k_base")
        self.error_types = [
            "Software Bug",
            "Hardware Failure",
            "Network Issue",
            "Performance Degradation",
            "Configuration Error",
            "Security Vulnerability",
            "Data Loss",
            "Integration Failure",
            "UI/UX Problem",
            "Authentication Error",
        ]
        self.components = [
            "API Gateway",
            "Database",
            "Frontend UI",
            "Authentication Service",
            "Payment Processor",
            "Notification Service",
            "File Storage",
            "Search Engine",
            "Cache Layer",
            "Background Worker",
        ]
        self.severity_levels = ["Critical", "High", "Medium", "Low"]

    def count_tokens(self, text: str) -> int:
        if not text:
            return 0
        return len(self.encoding.encode(text))

    def analyze(self, review_text: str, index: int) -> dict:
        if OPENAI_API_KEY:
            return self._analyze_with_llm(review_text)
        return self._analyze_fallback(review_text)

    def _analyze_with_llm(self, review_text: str) -> dict:
        try:
            import requests

            headers = {
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            }

            prompt = f"""Analyze the following product review and extract the main technical problem.
Return ONLY a JSON object with these fields:
- error_type: the type of technical error
- component: the affected component
- severity: one of Critical, High, Medium, Low
- summary: a one-sentence summary of the problem

Review: {review_text}

JSON:"""

            payload = {
                "model": "gpt-3.5-turbo",
                "messages": [
                    {
                        "role": "system",
                        "content": "You are a technical support analyst. Return only valid JSON.",
                    },
                    {"role": "user", "content": prompt},
                ],
                "temperature": 0.3,
                "max_tokens": 200,
            }

            resp = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers=headers,
                json=payload,
                timeout=30,
            )

            if resp.status_code == 200:
                content = resp.json()["choices"][0]["message"]["content"]
                cleaned = content.strip().strip("```json").strip("```").strip()
                return json.loads(cleaned)

        except Exception:
            pass

        return self._analyze_fallback(review_text)

    def _analyze_fallback(self, review_text: str) -> dict:
        text_lower = review_text.lower()

        error_type = self._match_error_type(text_lower)
        component = self._match_component(text_lower)
        severity = self._determine_severity(text_lower)
        summary = self._generate_summary(review_text, error_type, component)

        return {
            "error_type": error_type,
            "component": component,
            "severity": severity,
            "summary": summary,
        }

    def _match_error_type(self, text: str) -> str:
        keywords = {
            "Software Bug": [
                "bug",
                "crash",
                "freeze",
                "error",
                "exception",
                "glitch",
            ],
            "Hardware Failure": ["hardware", "device", "broken", "physical", "damage"],
            "Network Issue": [
                "network",
                "connection",
                "timeout",
                "disconnect",
                "latency",
            ],
            "Performance Degradation": [
                "slow",
                "performance",
                "lag",
                "unresponsive",
                "delay",
            ],
            "Configuration Error": [
                "setup",
                "configuration",
                "install",
                "deploy",
                "settings",
            ],
            "Security Vulnerability": [
                "security",
                "breach",
                "unauthorized",
                "vulnerability",
            ],
            "Data Loss": ["data", "lost", "missing", "deleted", "corrupt"],
            "Integration Failure": ["integration", "api", "third-party", "webhook"],
            "UI/UX Problem": [
                "ui",
                "ux",
                "display",
                "layout",
                "button",
                "menu",
                "navigation",
            ],
            "Authentication Error": [
                "login",
                "auth",
                "password",
                "permission",
                "access",
            ],
        }

        for error_type, words in keywords.items():
            if any(word in text for word in words):
                return error_type
        return "Software Bug"

    def _match_component(self, text: str) -> str:
        keywords = {
            "API Gateway": ["api", "gateway", "endpoint"],
            "Database": ["database", "db", "query", "sql", "data"],
            "Frontend UI": ["ui", "frontend", "page", "screen", "display", "button"],
            "Authentication Service": ["login", "auth", "password", "token", "session"],
            "Payment Processor": ["payment", "checkout", "invoice", "billing"],
            "Notification Service": ["email", "notification", "alert", "push"],
            "File Storage": ["file", "upload", "storage", "download", "document"],
            "Search Engine": ["search", "index", "filter"],
            "Cache Layer": ["cache", "slow", "performance"],
            "Background Worker": ["background", "job", "queue", "worker", "cron"],
        }

        for component, words in keywords.items():
            if any(word in text for word in words):
                return component
        return "API Gateway"

    def _determine_severity(self, text: str) -> str:
        critical_words = [
            "down",
            "outage",
            "data loss",
            "security",
            "breach",
            "critical",
        ]
        high_words = [
            "crash",
            "broken",
            "error",
            "fail",
            "urgent",
            "serious",
        ]
        medium_words = [
            "slow",
            "issue",
            "problem",
            "bug",
            "glitch",
        ]

        if any(w in text for w in critical_words):
            return "Critical"
        if any(w in text for w in high_words):
            return "High"
        if any(w in text for w in medium_words):
            return "Medium"
        return "Low"

    def _generate_summary(self, review: str, error_type: str, component: str) -> str:
        if len(review) > 100:
            return f"{error_type} detected in {component}: {review[:100]}..."
        return f"{error_type} detected in {component}: {review}"
