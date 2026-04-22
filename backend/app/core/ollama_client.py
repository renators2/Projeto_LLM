import logging

logger = logging.getLogger(__name__)

OLLAMA_MODEL = "tinyllama"
OLLAMA_BASE_URL = "http://ollama:11434/v1"

ollama_client = None

try:
    from openai import OpenAI
    ollama_client = OpenAI(base_url=OLLAMA_BASE_URL, api_key="ollama")
except ImportError:
    logger.warning("Pacote 'openai' não instalado. Ollama desativado.")
except Exception as e:
    logger.warning("Falha ao inicializar cliente Ollama: %s", e)
