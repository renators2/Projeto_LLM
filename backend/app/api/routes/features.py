import re
import json
import logging
from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    ClassifyRequest, ClassifyResponse,
    DecisionRequest, DecisionResponse,
    ExtractRequest, ExtractResponse,
    SummarizeRequest, SummarizeResponse,
)
from app.core.gemini import client, MODEL
from app.core.openai_client import openai_client, OPENAI_MODEL
from app.core.ollama_client import ollama_client, OLLAMA_MODEL

router = APIRouter()
logger = logging.getLogger(__name__)


def _parse_json(text: str) -> dict:
    match = re.search(r'\{.*\}', text, re.DOTALL)
    if match:
        return json.loads(match.group())
    raise ValueError("Nenhum JSON encontrado na resposta.")


def _generate(prompt: str, provider: str = "gemini") -> str:
    if provider == "ollama":
        if not ollama_client:
            raise HTTPException(
                status_code=503,
                detail="Ollama não disponível. Verifique se o serviço está rodando.",
            )
        response = ollama_client.chat.completions.create(
            model=OLLAMA_MODEL,
            messages=[{"role": "user", "content": prompt}],
        )
        text = response.choices[0].message.content
        if not text:
            raise ValueError("Resposta vazia recebida do Ollama.")
        return text

    if provider == "openai":
        if not openai_client:
            raise HTTPException(
                status_code=503,
                detail="OpenAI não disponível. Verifique se OPENAI_API_KEY está configurada corretamente no .env.",
            )
        response = openai_client.chat.completions.create(
            model=OPENAI_MODEL,
            messages=[{"role": "user", "content": prompt}],
        )
        text = response.choices[0].message.content
        if not text:
            raise ValueError("Resposta vazia recebida do modelo OpenAI.")
        return text
    if not client:
        raise HTTPException(
            status_code=503,
            detail="Gemini não disponível. Configure GEMINI_API_KEY no .env.",
        )
    response = client.models.generate_content(model=MODEL, contents=prompt)
    text = response.text
    if not text:
        raise ValueError("Resposta vazia recebida do modelo Gemini.")
    return text


@router.post(
    "/summarize",
    response_model=SummarizeResponse,
    summary="Sumarização de texto",
    description="Gera um resumo conciso de um texto longo usando IA.",
)
async def summarize(request: SummarizeRequest):
    try:
        prompt = "Resuma o seguinte texto de forma clara e concisa"
        if request.max_length:
            prompt += f", em no máximo {request.max_length} palavras"
        prompt += f":\n\n{request.text}"
        return SummarizeResponse(summary=_generate(prompt, request.provider))
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Erro em summarize [provider=%s]: %s", request.provider, e)
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/classify",
    response_model=ClassifyResponse,
    summary="Classificação de texto",
    description="Classifica um texto em uma das categorias fornecidas.",
)
async def classify(request: ClassifyRequest):
    try:
        categories_str = ", ".join(request.categories)
        prompt = f"""Classifique o texto abaixo em uma das categorias: {categories_str}

Texto: {request.text}

Responda APENAS com um JSON válido, sem markdown, no formato:
{{"category": "categoria escolhida", "confidence": "high | medium | low", "explanation": "breve explicação"}}"""
        data = _parse_json(_generate(prompt, request.provider))
        return ClassifyResponse(**data)
    except HTTPException:
        raise
    except json.JSONDecodeError:
        raise HTTPException(status_code=422, detail="Falha ao interpretar resposta da IA.")
    except Exception as e:
        logger.exception("Erro em classify [provider=%s]: %s", request.provider, e)
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/extract",
    response_model=ExtractResponse,
    summary="Extração de informações",
    description="Extrai campos específicos de um texto não estruturado.",
)
async def extract(request: ExtractRequest):
    try:
        fields_str = ", ".join(request.fields)
        prompt = f"""Extraia as seguintes informações do texto: {fields_str}

Texto: {request.text}

Responda APENAS com um JSON válido, sem markdown, onde as chaves são os campos solicitados.
Se um campo não for encontrado, use null como valor."""
        data = _parse_json(_generate(prompt, request.provider))
        return ExtractResponse(extracted=data)
    except HTTPException:
        raise
    except json.JSONDecodeError:
        raise HTTPException(status_code=422, detail="Falha ao interpretar resposta da IA.")
    except Exception as e:
        logger.exception("Erro em extract [provider=%s]: %s", request.provider, e)
        raise HTTPException(status_code=500, detail=str(e))


@router.post(
    "/decision",
    response_model=DecisionResponse,
    summary="Apoio à decisão",
    description="Analisa uma situação e opções, fornecendo recomendação fundamentada.",
)
async def decision(request: DecisionRequest):
    try:
        options_str = "\n".join(f"- {opt}" for opt in request.options)
        prompt = f"""Você é um assistente de apoio à decisão. Analise a situação e as opções abaixo:

Situação: {request.situation}

Opções:
{options_str}

Responda APENAS com um JSON válido, sem markdown, no formato:
{{"recommendation": "a melhor opção", "analysis": "análise detalhada explicando os prós e contras de cada opção e o motivo da recomendação"}}"""
        data = _parse_json(_generate(prompt, request.provider))
        return DecisionResponse(**data)
    except HTTPException:
        raise
    except json.JSONDecodeError:
        raise HTTPException(status_code=422, detail="Falha ao interpretar resposta da IA.")
    except Exception as e:
        logger.exception("Erro em decision [provider=%s]: %s", request.provider, e)
        raise HTTPException(status_code=500, detail=str(e))
