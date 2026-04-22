import logging
from app.core.config import settings

logger = logging.getLogger(__name__)

client = None
MODEL = "gemini-2.0-flash"

_key = settings.GEMINI_API_KEY
if _key and _key.strip():
    try:
        from google import genai
        client = genai.Client(api_key=_key.strip())
    except Exception as e:
        logger.warning("Falha ao inicializar cliente Gemini: %s", e)
else:
    logger.warning("GEMINI_API_KEY não configurada. Funcionalidades Gemini desativadas.")
