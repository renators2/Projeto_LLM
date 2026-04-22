import logging

logger = logging.getLogger(__name__)

OPENAI_MODEL = "gpt-4o-mini"

try:
    from openai import OpenAI
    from app.core.config import settings

    _key = settings.OPENAI_API_KEY
    openai_client = OpenAI(api_key=_key) if (_key and _key.startswith("sk-")) else None
    if _key and not _key.startswith("sk-"):
        logger.warning("OPENAI_API_KEY configurada mas não parece válida (deve começar com 'sk-'). OpenAI desativada.")
except ImportError:
    logger.warning("Pacote 'openai' não instalado. Funcionalidades OpenAI desativadas.")
    openai_client = None
