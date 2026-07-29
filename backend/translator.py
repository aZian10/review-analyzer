import os
import hashlib

TRANSLATION_API_URL = os.getenv("TRANSLATION_API_URL", "")
TRANSLATION_API_KEY = os.getenv("TRANSLATION_API_KEY", "")


class Translator:
    def __init__(self):
        self.cache = {}

    def translate(self, text: str, target_lang: str = "en") -> str:
        text_hash = hashlib.md5(text.encode()).hexdigest()
        if text_hash in self.cache:
            return self.cache[text_hash]

        if not text.strip():
            return text

        if TRANSLATION_API_URL and TRANSLATION_API_KEY:
            translated = self._call_translation_api(text, target_lang)
        else:
            translated = self._local_fallback(text, target_lang)

        self.cache[text_hash] = translated
        return translated

    def _call_translation_api(self, text: str, target_lang: str) -> str:
        try:
            import requests

            headers = {
                "Authorization": f"Bearer {TRANSLATION_API_KEY}",
                "Content-Type": "application/json",
            }

            payload = {
                "text": text,
                "target_lang": target_lang,
            }

            resp = requests.post(
                TRANSLATION_API_URL, headers=headers, json=payload, timeout=15
            )

            if resp.status_code == 200:
                data = resp.json()
                return data.get("translated_text", text)

        except Exception:
            pass

        return self._local_fallback(text, target_lang)

    def _local_fallback(self, text: str, target_lang: str) -> str:
        return text
