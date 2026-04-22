from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.routes import chat, features

app = FastAPI(
    title="AI Assistant API",
    description="""
## Backend do AI Assistant — 2ª Avaliação

API que integra o modelo **Gemini 1.5 Flash** do Google para oferecer funcionalidades de IA:

- **Chat**: Conversação contextual com histórico
- **Sumarização**: Resumo automático de textos
- **Classificação**: Categorização de textos em classes definidas
- **Extração**: Extração de campos estruturados de textos livres
- **Apoio à Decisão**: Análise e recomendação para tomada de decisões
    """,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat.router, prefix="/api/chat", tags=["Chat"])
app.include_router(features.router, prefix="/api", tags=["Funcionalidades IA"])


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "AI Assistant API está rodando. Acesse /docs para a documentação."}


@app.get("/health", tags=["Health"])
async def health():
    return {"status": "healthy"}
