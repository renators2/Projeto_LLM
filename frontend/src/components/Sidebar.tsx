"use client";

import { MessageSquare, FileText, Tag, Search, Lightbulb } from "lucide-react";

export type Feature = "chat" | "summarize" | "classify" | "extract" | "decision";

interface SidebarProps {
  activeFeature: Feature;
  onFeatureChange: (feature: Feature) => void;
}

const features: {
  id: Feature;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  { id: "chat", label: "Chat", icon: MessageSquare, description: "Converse com a IA" },
  { id: "summarize", label: "Resumir", icon: FileText, description: "Sumarize textos" },
  { id: "classify", label: "Classificar", icon: Tag, description: "Classifique textos" },
  { id: "extract", label: "Extrair", icon: Search, description: "Extraia informações" },
  { id: "decision", label: "Decisão", icon: Lightbulb, description: "Apoio à decisão" },
];

export default function Sidebar({ activeFeature, onFeatureChange }: SidebarProps) {
  return (
    <div className="w-64 bg-gray-900 border-r border-gray-700 flex flex-col shrink-0">
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold text-white">AI Assistant</h1>
        <p className="text-xs text-gray-400 mt-1">Powered by Gemini</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {features.map(({ id, label, icon: Icon, description }) => (
          <button
            key={id}
            onClick={() => onFeatureChange(id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-all duration-150 ${
              activeFeature === id
                ? "bg-blue-600 text-white shadow-lg"
                : "text-gray-400 hover:bg-gray-800 hover:text-white"
            }`}
          >
            <Icon size={18} className="shrink-0" />
            <div>
              <p className="text-sm font-medium leading-none">{label}</p>
              <p className="text-xs opacity-70 mt-0.5">{description}</p>
            </div>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-700">
        <p className="text-xs text-gray-500 text-center">2ª Avaliação · 2025</p>
      </div>
    </div>
  );
}
