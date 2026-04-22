# AI Assistant — 2ª Avaliação

## Nomes e Matrículas

| Nome | Matrícula |
|------|-----------|
| Renato Felipe Jo da Silva | 2415050018 |

## Descrição do Projeto

Aplicação web de assistente inteligente que utiliza o modelo **Gemini 1.5 Flash** do Google como núcleo de processamento de linguagem natural. O sistema oferece cinco funcionalidades de IA acessíveis por uma interface moderna:

| Feature | Descrição |
|---------|-----------|
| Chat | Conversação contextual com histórico de mensagens |
| Sumarização | Resumo automático de textos longos |
| Classificação | Categorização de textos em classes definidas pelo usuário |
| Extração | Extração de campos estruturados de textos livres |
| Apoio à Decisão | Análise e recomendação fundamentada para tomada de decisões |

## Tecnologias Utilizadas

**Frontend**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- Zustand (gerenciamento de estado)
- Axios

**Backend**
- Python 3.12
- FastAPI + Uvicorn
- Pydantic / Pydantic-Settings
- Google Generative AI SDK (`google-generativeai`)

**Infraestrutura**
- Docker
- Docker Compose

## Arquitetura

```
┌────────────────────┐        ┌────────────────────┐        ┌──────────────┐
│  Frontend          │  HTTP  │  Backend           │  API   │  Gemini LLM  │
│  Next.js :3000     │◄──────►│  FastAPI :8000     │◄──────►│  Google AI   │
└────────────────────┘        └────────────────────┘        └──────────────┘
```

## Instruções de Execução

### Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) e Docker Compose instalados
- Chave de API do Google Gemini — obtenha gratuitamente em [aistudio.google.com](https://aistudio.google.com/app/apikey)

### Passo a passo

**1. Clone o repositório**
```bash
git clone <url-do-repositorio>
cd <nome-do-repositorio>
```

**2. Configure a chave de API**
```bash
cp .env.example .env
```
Abra o arquivo `.env` e substitua `your_gemini_api_key_here` pela sua chave real:
```
GEMINI_API_KEY=AIza...
```

**3. Suba os containers**
```bash
docker compose up --build
```

**4. Acesse a aplicação**

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend (Swagger) | http://localhost:8000/docs |
| Backend (ReDoc) | http://localhost:8000/redoc |

### Parar os containers

```bash
docker compose down
```
