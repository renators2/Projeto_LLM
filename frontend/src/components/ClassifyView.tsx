"use client";

import { useState } from "react";
import { Tag, Loader2, Plus, X } from "lucide-react";
import { featuresApi, getErrorMessage } from "@/lib/api";
import ModelSelector, { Provider } from "@/components/ModelSelector";

const CONFIDENCE_STYLES: Record<string, string> = {
  high: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
  low: "bg-red-100 text-red-800 border-red-200",
};

export default function ClassifyView() {
  const [text, setText] = useState("");
  const [categories, setCategories] = useState(["Positivo", "Negativo", "Neutro"]);
  const [newCategory, setNewCategory] = useState("");
  const [provider, setProvider] = useState<Provider>("gemini");
  const [result, setResult] = useState<{
    category: string;
    confidence: string;
    explanation: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const addCategory = () => {
    const trimmed = newCategory.trim();
    if (trimmed && !categories.includes(trimmed)) {
      setCategories([...categories, trimmed]);
      setNewCategory("");
    }
  };

  const removeCategory = (cat: string) => {
    if (categories.length > 2) setCategories(categories.filter((c) => c !== cat));
  };

  const handleSubmit = async () => {
    if (!text.trim() || categories.length < 2) return;
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const { data } = await featuresApi.classify(text, categories, provider);
      setResult(data);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  };

  const confidenceStyle =
    CONFIDENCE_STYLES[result?.confidence?.toLowerCase() || ""] ||
    "bg-gray-100 text-gray-800 border-gray-200";

  return (
    <div className="flex flex-col h-full bg-gray-50 overflow-y-auto">
      <div className="max-w-3xl mx-auto w-full p-6 space-y-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Tag className="text-blue-600" size={26} />
              Classificação de Texto
            </h2>
            <p className="text-gray-500 mt-1 text-sm">
              Classifique textos em categorias personalizadas usando IA
            </p>
          </div>
          <ModelSelector value={provider} onChange={setProvider} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Texto para classificar
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder="Digite ou cole o texto que deseja classificar..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Categorias{" "}
              <span className="text-gray-400 font-normal">(mínimo 2)</span>
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {categories.map((cat) => (
                <span
                  key={cat}
                  className="flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                >
                  {cat}
                  <button
                    onClick={() => removeCategory(cat)}
                    disabled={categories.length <= 2}
                    className="hover:text-red-600 disabled:opacity-30 ml-0.5"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addCategory()}
                placeholder="Nova categoria..."
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                onClick={addCategory}
                className="bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !text.trim() || categories.length < 2}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg transition-colors text-sm font-medium"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Tag size={16} />
            )}
            {isLoading ? "Classificando..." : "Classificar texto"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Resultado da classificação:</h3>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl font-bold text-blue-600">
                {result.category}
              </span>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium border ${confidenceStyle}`}
              >
                Confiança: {result.confidence}
              </span>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              {result.explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
