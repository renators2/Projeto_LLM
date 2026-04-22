"use client";

import { useState } from "react";
import { Lightbulb, Loader2, Plus, X } from "lucide-react";
import { featuresApi, getErrorMessage } from "@/lib/api";
import ModelSelector, { Provider } from "@/components/ModelSelector";

export default function DecisionView() {
  const [situation, setSituation] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [provider, setProvider] = useState<Provider>("gemini");
  const [result, setResult] = useState<{
    recommendation: string;
    analysis: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const updateOption = (index: number, value: string) => {
    const updated = [...options];
    updated[index] = value;
    setOptions(updated);
  };

  const addOption = () => setOptions([...options, ""]);

  const removeOption = (index: number) => {
    if (options.length > 2) setOptions(options.filter((_, i) => i !== index));
  };

  const validOptions = options.filter((o) => o.trim());

  const handleSubmit = async () => {
    if (!situation.trim() || validOptions.length < 2) return;
    setIsLoading(true);
    setError("");
    setResult(null);

    try {
      const { data } = await featuresApi.decision(situation, validOptions, provider);
      setResult(data);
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
              <Lightbulb className="text-blue-600" size={26} />
              Apoio à Decisão
            </h2>
            <p className="text-gray-500 mt-1 text-sm">
              Descreva uma situação e opções — a IA analisa e recomenda a melhor escolha
            </p>
          </div>
          <ModelSelector value={provider} onChange={setProvider} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Situação / Problema
            </label>
            <textarea
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              rows={4}
              placeholder="Descreva detalhadamente a situação ou problema que precisa de decisão..."
              className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Opções disponíveis{" "}
              <span className="text-gray-400 font-normal">(mínimo 2)</span>
            </label>
            <div className="space-y-2 mb-3">
              {options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="w-6 text-sm text-gray-500 font-medium text-center shrink-0">
                    {index + 1}.
                  </span>
                  <input
                    value={option}
                    onChange={(e) => updateOption(index, e.target.value)}
                    placeholder={`Opção ${index + 1}...`}
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={() => removeOption(index)}
                    disabled={options.length <= 2}
                    className="p-2 text-gray-400 hover:text-red-500 disabled:opacity-30 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={addOption}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
            >
              <Plus size={15} />
              Adicionar opção
            </button>
          </div>

          <button
            onClick={handleSubmit}
            disabled={isLoading || !situation.trim() || validOptions.length < 2}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-lg transition-colors text-sm font-medium"
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Lightbulb size={16} />
            )}
            {isLoading ? "Analisando..." : "Analisar e recomendar"}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-xs font-semibold text-blue-500 uppercase tracking-wide mb-1">
                Recomendação
              </p>
              <p className="text-blue-900 font-semibold text-base">
                {result.recommendation}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Análise detalhada
              </p>
              <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                {result.analysis}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
