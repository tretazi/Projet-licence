import React from "react"
import ChatBot from "@/components/chatbot"

export default function ChatbotPage() {
  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: "hsl(var(--background))" }}>
      <h1 className="text-3xl font-bold mb-4" style={{ color: "hsl(var(--foreground))" }}>Assistant IA</h1>
      <p className="mb-8" style={{ color: "hsl(var(--muted-foreground))" }}>Discutez avec l'assistant IA pour obtenir de l'aide sur la conformité fiscale.</p>
      <div className="w-full max-w-6xl mx-auto">
        <ChatBot />
      </div>
    </div>
  )
}