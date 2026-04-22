"use client";

import { useState } from "react";
import Sidebar, { Feature } from "@/components/Sidebar";
import ChatView from "@/components/ChatView";
import SummarizeView from "@/components/SummarizeView";
import ClassifyView from "@/components/ClassifyView";
import ExtractView from "@/components/ExtractView";
import DecisionView from "@/components/DecisionView";

export default function Home() {
  const [activeFeature, setActiveFeature] = useState<Feature>("chat");

  return (
    <div className="flex h-screen bg-gray-900 text-white overflow-hidden">
      <Sidebar
        activeFeature={activeFeature}
        onFeatureChange={setActiveFeature}
      />
      <main className="flex-1 overflow-hidden">
        {activeFeature === "chat" && <ChatView />}
        {activeFeature === "summarize" && <SummarizeView />}
        {activeFeature === "classify" && <ClassifyView />}
        {activeFeature === "extract" && <ExtractView />}
        {activeFeature === "decision" && <DecisionView />}
      </main>
    </div>
  );
}
