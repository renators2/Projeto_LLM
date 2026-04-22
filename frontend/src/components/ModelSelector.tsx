"use client";

export type Provider = "gemini" | "openai" | "ollama";

interface ModelSelectorProps {
  value: Provider;
  onChange: (provider: Provider) => void;
}

const PROVIDERS: { id: Provider; label: string; model: string; activeClass: string }[] = [
  { id: "gemini", label: "Gemini",  model: "gemini-2.0-flash", activeClass: "bg-blue-600 text-white" },
  { id: "openai", label: "OpenAI",  model: "gpt-4o-mini",      activeClass: "bg-green-600 text-white" },
  { id: "ollama", label: "Ollama",  model: "tinyllama",         activeClass: "bg-purple-600 text-white" },
];

export default function ModelSelector({ value, onChange }: ModelSelectorProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-gray-500 font-medium">Modelo:</span>
      <div className="flex rounded-lg border border-gray-200 overflow-hidden text-sm">
        {PROVIDERS.map((p) => (
          <button
            key={p.id}
            onClick={() => onChange(p.id)}
            title={p.model}
            className={`px-4 py-1.5 font-medium transition-colors ${
              value === p.id
                ? p.activeClass
                : "bg-white text-gray-600 hover:bg-gray-50"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
