import axios, { AxiosError } from "axios";
import { Provider } from "@/components/ModelSelector";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ detail: string }>;
    if (axiosError.response?.data?.detail) {
      return axiosError.response.data.detail;
    }
    if (axiosError.message) {
      return axiosError.message;
    }
  }
  if (error instanceof Error) return error.message;
  return "Erro desconhecido.";
}

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

export interface Message {
  role: "user" | "model";
  content: string;
}

export const chatApi = {
  sendMessage: (message: string, history: Message[], provider: Provider = "gemini") =>
    api.post<{ response: string }>("/api/chat/", { message, history, provider }),
};

export const featuresApi = {
  summarize: (text: string, max_length?: number, provider: Provider = "gemini") =>
    api.post<{ summary: string }>("/api/summarize", { text, max_length, provider }),

  classify: (text: string, categories: string[], provider: Provider = "gemini") =>
    api.post<{ category: string; confidence: string; explanation: string }>(
      "/api/classify",
      { text, categories, provider }
    ),

  extract: (text: string, fields: string[], provider: Provider = "gemini") =>
    api.post<{ extracted: Record<string, unknown> }>("/api/extract", {
      text,
      fields,
      provider,
    }),

  decision: (situation: string, options: string[], provider: Provider = "gemini") =>
    api.post<{ recommendation: string; analysis: string }>("/api/decision", {
      situation,
      options,
      provider,
    }),
};

export default api;
