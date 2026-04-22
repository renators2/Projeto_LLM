"use client";

import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { featuresApi, getErrorMessage } from "@/lib/api";
import ModelSelector, { Provider } from "@/components/ModelSelector";

export default function SummarizeView() {
  const [text, setText] = useState("");
  const [maxLength, setMaxLength] = useState("");
  const [provider, setProvider] = useState<Provider>("gemini");
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setError("");
    setSummary("");

    try {
      const { data } = await featuresApi.summarize(
        text,
        maxLength ? parseInt(maxLength) : undefined,
        provider
      );
      setSummary(data.summary);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full p-6 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <FileText className="text-blue-600" size={26} />
              Sumarização de Texto
            </h2>
            <p className="text-gray-500 mt-1 text-sm">
              Cole um texto longo e obtenha um resumo gerado por IA
            </p>
          </div>
          <ModelSelector value={provider} onChange={setProvider} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Texto para resumir
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              placeholder="Cole aqui o texto que deseja resumir..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tamanho máximo em palavras{" "}
              <span className="text-gray-400 font-normal">(opcional)</span>
            </label>
            <input
              type="number"
              value={maxLength}
              onChange={(e) => setMaxLength(e.target.value)}
              placeholder="Ex: 100"
              min={10}
              className="w-36 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !text.trim()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg transition-colors text-sm font-medium"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <FileText size={16} />
            )}
            {isLoading ? "Resumindo..." : "Resumir texto"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {summary && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
              Resumo gerado
            </h3>
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
              {summary}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
