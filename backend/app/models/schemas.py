from pydantic import BaseModel
from typing import Any, List, Literal, Optional

Provider = Literal["gemini", "openai", "ollama"]


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: List[Message] = []
    provider: Provider = "gemini"


class ChatResponse(BaseModel):
    response: str


class SummarizeRequest(BaseModel):
    text: str
    max_length: Optional[int] = None
    provider: Provider = "gemini"


class SummarizeResponse(BaseModel):
    summary: str


class ClassifyRequest(BaseModel):
    text: str
    categories: List[str]
    provider: Provider = "gemini"


class ClassifyResponse(BaseModel):
    category: str
    confidence: str
    explanation: str


class ExtractRequest(BaseModel):
    text: str
    fields: List[str]
    provider: Provider = "gemini"


class ExtractResponse(BaseModel):
    extracted: dict[str, Any]


class DecisionRequest(BaseModel):
    situation: str
    options: List[str]
    provider: Provider = "gemini"


class DecisionResponse(BaseModel):
    recommendation: str
    analysis: str
