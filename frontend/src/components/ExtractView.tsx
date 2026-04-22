"use client";

import { useState } from "react";
import { Search, Loader2, Plus, X } from "lucide-react";
import { featuresApi, getErrorMessage } from "@/lib/api";
import ModelSelector, { Provider } from "@/components/ModelSelector";

export default function ExtractView() {
  const [text, setText] = useState("");
  const [fields, setFields] = useState(["nome", "email", "telefone"]);
  const [newField, setNewField] = useState("");
  const [provider, setProvider] = useState<Provider>("gemini");
  const [result, setResult] = useState<Record<string, unknown> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const addField = () => {
    const trimmed = newField.trim();
    if (trimmed && !fields.includes(trimmed)) {
      setFields([...fields, trimmed]);
      setNewField("");
    }
  };

  const removeField = (field: string) => {
    if (fields.length > 1) setFields(fields.filter((f) => f !== field));
  };

  const handleSubmit = async () => {
    if (!text.trim() || fields.length === 0) return;
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const { data } = await featuresApi.extract(text, fields, provider);
      setResult(data.extracted);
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
              <Search className="text-blue-600" size={26} />
              Extração de Informações
            </h2>
            <p className="text-gray-500 mt-1 text-sm">
              Extraia campos específicos de qualquer texto não estruturado
            </p>
          </div>
          <ModelSelector value={provider} onChange={setProvider} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Texto de origem
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              placeholder="Cole aqui o texto do qual deseja extrair informações..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Campos a extrair
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {fields.map((field) => (
                <span
                  key={field}
                  className="flex items-center gap-1 bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm"
                >
                  {field}
                  <button
                    onClick={() => removeField(field)}
                    disabled={fields.length <= 1}
                    className="hover:text-red-600 disabled:opacity-30 ml-0.5"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newField}
                onChange={(e) => setNewField(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addField()}
                placeholder="Novo campo (ex: endereço)..."
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={addField}
                className="bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !text.trim() || fields.length === 0}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg transition-colors text-sm font-medium"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Search size={16} />
            )}
            {isLoading ? "Extraindo..." : "Extrair informações"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Informações extraídas:
            </h3>
            <div className="space-y-3">
              {Object.entries(result).map(([key, value]) => (
                <div
                  key={key}
                  className="flex gap-4 border-b border-gray-100 pb-3 last:border-0 last:pb-0"
                >
                  <span className="text-sm font-medium text-gray-500 w-36 shrink-0 capitalize">
                    {key}:
                  </span>
                  <span className="text-sm text-gray-900">
                    {value !== null && value !== undefined
                      ? String(value)
                      : "Não encontrado"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
