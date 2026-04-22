import logging
from fastapi import APIRouter, HTTPException
from app.models.schemas import ChatRequest, ChatResponse
from app.core.gemini import client, MODEL
from app.core.openai_client import openai_client, OPENAI_MODEL
from app.core.ollama_client import ollama_client, OLLAMA_MODEL

router = APIRouter()
logger = logging.getLogger(__name__)


@router.post(
    "/",
    response_model=ChatResponse,
    summary="Chat com IA",
    description="Envia uma mensagem e recebe uma resposta do modelo selecionado. O histórico da conversa é mantido no frontend.",
)
async def chat(request: ChatRequest):
    try:
        if request.provider == "ollama":
            if not ollama_client:
                raise HTTPException(
                    status_code=503,
                    detail="Ollama não disponível. Verifique se o serviço está rodando.",
                )
            messages = [
                {"role": "assistant" if msg.role == "model" else msg.role, "content": msg.content}
                for msg in request.history
            ]
            messages.append({"role": "user", "content": request.message})
            response = ollama_client.chat.completions.create(
                model=OLLAMA_MODEL,
                messages=messages,
            )
            text = response.choices[0].message.content
            if not text:
                raise ValueError("Resposta vazia recebida do Ollama.")
            return ChatResponse(response=text)

        if request.provider == "openai":
            if not openai_client:
                raise HTTPException(
                    status_code=503,
                    detail="OpenAI não disponível. Verifique se OPENAI_API_KEY está configurada corretamente no .env.",
                )
            messages = [
                {"role": "assistant" if msg.role == "model" else msg.role, "content": msg.content}
                for msg in request.history
            ]
            messages.append({"role": "user", "content": request.message})
            response = openai_client.chat.completions.create(
                model=OPENAI_MODEL,
                messages=messages,
            )
            text = response.choices[0].message.content
            if not text:
                raise ValueError("Resposta vazia recebida do modelo OpenAI.")
            return ChatResponse(response=text)

        if not client:
            raise HTTPException(
                status_code=503,
                detail="Gemini não disponível. Configure GEMINI_API_KEY no .env.",
            )
        from google.genai import types as gemini_types
        contents = [
            gemini_types.Content(
                role=msg.role,
                parts=[gemini_types.Part(text=msg.content)],
            )
            for msg in request.history
        ]
        contents.append(
            gemini_types.Content(
                role="user",
                parts=[gemini_types.Part(text=request.message)],
            )
        )
        response = client.models.generate_content(model=MODEL, contents=contents)
        text = response.text
        if not text:
            raise ValueError("Resposta vazia recebida do modelo Gemini.")
        return ChatResponse(response=text)

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Erro ao processar chat [provider=%s]: %s", request.provider, e)
        raise HTTPException(status_code=500, detail=str(e))
