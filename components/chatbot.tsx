"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, Bot, User, Lightbulb, HelpCircle, AlertCircle, Trash2 } from "lucide-react"

interface Message {
  id: string
  content: string
  sender: "user" | "bot"
  timestamp: Date
  type?: "info" | "warning" | "success"
}

export default function ChatBot() {
  const initialWelcomeText =
    "Bonjour ! Je suis votre assistant IA spécialisé dans la Charte du Contribuable 2025 du Cameroun. Je peux vous aider à comprendre vos droits et obligations fiscales camerounaises. Posez-moi vos questions !"

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: initialWelcomeText,
      sender: "bot",
      timestamp: new Date(),
      type: "info",
    },
  ])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)

  // UI/UX: auto-scroll et focus
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, isTyping])

  const quickQuestions = [
    "Quels sont mes droits lors d'un contrôle fiscal ?",
    "Comment contester une décision fiscale ?",
    "Quels sont les délais de prescription ?",
    "Comment faire un recours gracieux ?",
    "Quels sont mes droits en matière de secret professionnel ?",
    "Comment obtenir un délai de paiement ?"
  ]

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      sender: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputValue("")
    setIsTyping(true)

    try {
      // Appel à l'API Flask RAG
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          "question": inputValue,
          "include_sources": false
        })
      })

      if (!response.ok) {
        throw new Error('Erreur lors de la communication avec l\'API')
      }

      const data = await response.json()
      
      // Créer la réponse du bot avec les sources seulement si nécessaire
      let botContent = data.answer
      
      // N'afficher les sources que si la réponse contient des informations techniques
      const isGreeting = data.answer.toLowerCase().includes('bonjour') && 
                        (data.answer.toLowerCase().includes('comment puis-je') || 
                         data.answer.toLowerCase().includes('que puis-je') ||
                         data.answer.toLowerCase().includes('comment vous aider'))
      
      const isTechnicalResponse = !isGreeting && (
        data.answer.toLowerCase().includes('charte') || 
        data.answer.toLowerCase().includes('fiscal') ||
        data.answer.toLowerCase().includes('droit') ||
        data.answer.toLowerCase().includes('tva') ||
        data.answer.toLowerCase().includes('impôt') ||
        data.answer.toLowerCase().includes('douane') ||
        data.answer.toLowerCase().includes('page') ||
        data.answer.toLowerCase().includes('sources')
      )
      
      if (data.sources && data.sources.length > 0 && isTechnicalResponse) {
        botContent += `\n\n📚 Sources : ${data.sources.join(', ')}`
      }

      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: botContent,
        sender: "bot",
        timestamp: new Date(),
        type: "info",
      }
      
      setMessages((prev) => [...prev, botMessage])
    } catch (error) {
      console.error('Erreur:', error)
      
      // Message d'erreur en cas de problème
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "Désolé, je ne peux pas répondre pour le moment. Veuillez vérifier que le serveur Flask est bien démarré sur le port 5000.",
        sender: "bot",
        timestamp: new Date(),
        type: "warning",
      }
      
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const generateBotResponse = (input: string): { content: string; type?: "info" | "warning" | "success" } => {
    const lowerInput = input.toLowerCase()

    if (lowerInput.includes("score") || lowerInput.includes("conformité")) {
      return {
        content:
          "Le score de non-conformité est calculé par notre modèle Logistic Regression avec ADASYN. Un score ≥ 0.5 indique un risque élevé de non-conformité. Les facteurs principaux incluent les retards de paiement, les sanctions passées, et le ratio revenu/chiffre d'affaires.",
        type: "info",
      }
    }

    if (lowerInput.includes("alerte") || lowerInput.includes("conteste")) {
      return {
        content:
          "Si un contribuable conteste une alerte : 1) Vérifiez les données saisies, 2) Consultez l'historique des contrôles, 3) Proposez une révision manuelle, 4) Documentez la contestation dans le système.",
        type: "warning",
      }
    }

    if (lowerInput.includes("ajouter") || lowerInput.includes("nouveau")) {
      return {
        content:
          'Pour ajouter un nouveau contribuable : 1) Accédez à l\'onglet "Prédiction", 2) Remplissez tous les champs obligatoires, 3) Vérifiez les données, 4) Cliquez sur "Analyser et Prédire". Le système enregistrera automatiquement les informations.',
        type: "success",
      }
    }

    if (lowerInput.includes("seuil") || lowerInput.includes("risque")) {
      return {
        content:
          "Seuils de risque : Faible (0.0-0.3), Moyen (0.3-0.5), Élevé (0.5-1.0). Le seuil optimal pour déclencher une alerte est de 0.5, basé sur l'optimisation F1-score du modèle.",
        type: "info",
      }
    }

    if (lowerInput.includes("email") || lowerInput.includes("mail")) {
      return {
        content:
          "Les e-mails sont envoyés automatiquement aux contribuables avec un score ≥ 0.5. Le contenu est personnalisé selon les facteurs de risque détectés. Limite : 1 e-mail par mois par contribuable.",
        type: "info",
      }
    }

    if (lowerInput.includes("modèle") || lowerInput.includes("ia")) {
      return {
        content:
          "Notre modèle utilise LogisticRegression avec ADASYN, entraîné sur 60 000 contribuables. Métriques : F1-score > 0.8, Précision > 0.8, Rappel > 0.8. Le modèle est mis à jour mensuellement.",
        type: "success",
      }
    }

    return {
      content:
        "Je ne suis pas sûr de comprendre votre question. Pouvez-vous la reformuler ou choisir une question suggérée ci-dessous ?",
      type: "warning",
    }
  }

  const handleQuickQuestion = (question: string) => {
    setInputValue(question)
  }

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        content: initialWelcomeText,
        sender: "bot",
        timestamp: new Date(),
        type: "info",
      },
    ])
    setInputValue("")
    setIsTyping(false)
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      {/* Chat principal */}
      <div className="lg:col-span-2">
        <Card className="h-[600px] flex flex-col border" style={{ backgroundColor: "hsl(var(--card))" }}>
          <CardHeader className="border-b">
            <CardTitle className="flex items-center space-x-2" style={{ color: "hsl(var(--foreground))" }}>
              <Bot className="h-5 w-5" style={{ color: "hsl(var(--primary))" }} />
              <span>Assistant IA Fiscal Camerounais</span>
              <div className="ml-auto flex items-center space-x-2">
                
                <Badge variant="outline" className="border" style={{ borderColor: "hsl(142 62% 25%)", color: "hsl(142 72% 45%)" }}>
                  En ligne
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hover:bg-transparent"
                  style={{ color: "hsl(var(--muted-foreground))" }}
                  onClick={handleClearChat}
                  title="Effacer la discussion"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>

          <CardContent className="flex-1 min-h-0 flex flex-col p-0">
            <ScrollArea className="flex-1 min-h-0 p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex items-start space-x-3 animate-in fade-in slide-in-from-bottom-2 ${
                      message.sender === "user" ? "flex-row-reverse space-x-reverse" : ""
                    }`}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarFallback
                        className={`${message.sender === "user" ? "text-white" : "text-muted-foreground"}`}
                        style={{ backgroundColor: message.sender === "user" ? "hsl(var(--primary))" : "hsl(var(--secondary))" }}
                      >
                        {message.sender === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>

                    <div className={`flex-1 max-w-xs lg:max-w-md ${message.sender === "user" ? "text-right" : ""}`}>
                      <div
                        className={`inline-block p-3 rounded-lg ${
                          message.sender === "user"
                            ? "text-white shadow-lg"
                            : "border shadow-md"
                        }`}
                        style={{
                          backgroundColor:
                            message.sender === "user"
                              ? "hsl(var(--primary))"
                              : "hsl(0 0% 100%)",
                          color: message.sender === "user" ? undefined : "#000",
                          borderColor:
                            message.sender === "user"
                              ? "hsl(var(--primary))"
                              : message.type === "warning"
                                ? "hsl(43 86% 45%)"
                                : message.type === "success"
                                  ? "hsl(142 62% 25%)"
                                  : "hsl(var(--border))",
                          boxShadow: message.sender === "user" ? "0 10px 25px -10px hsla(262 83% 58% / 0.35)" : undefined,
                        }}
                      >
                        {message.type && message.sender === "bot" && (
                          <div className="flex items-center space-x-1 mb-2">
                            {message.type === "warning" && <AlertCircle className="h-4 w-4" />}
                            {message.type === "success" && <Lightbulb className="h-4 w-4" />}
                            {message.type === "info" && <HelpCircle className="h-4 w-4" />}
                          </div>
                        )}
                        <p className="text-sm whitespace-pre-wrap leading-relaxed break-words">{message.content}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{message.timestamp.toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-start space-x-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="text-muted-foreground" style={{ backgroundColor: "hsl(var(--secondary))" }}>
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="p-3 rounded-lg" style={{ backgroundColor: "hsl(var(--secondary))" }}>
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 rounded-full animate-bounce" style={{ backgroundColor: "hsl(var(--muted-foreground))" }}></div>
                        <div
                          className="w-2 h-2 rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        ></div>
                        <div
                          className="w-2 h-2 rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={endOfMessagesRef} />
              </div>
            </ScrollArea>

            <div className="border-t p-4">
              <div className="flex space-x-2">
                <Input
                  ref={inputRef}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Posez votre question... Appuyez sur Entrée pour envoyer"
                  className="border"
                  style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                />
                <Button
                  onClick={handleSendMessage}
                  className="hover:opacity-95"
                  style={{ backgroundColor: "hsl(var(--primary))" }}
                  disabled={!inputValue.trim() || isTyping}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Panneau latéral */}
      <div className="space-y-6">
        <Card className="border" style={{ backgroundColor: "hsl(var(--card))" }}>
          <CardHeader>
            <CardTitle style={{ color: "hsl(var(--foreground))" }}>Questions Fréquentes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {quickQuestions.map((question, index) => (
              <Button
                key={index}
                variant="ghost"
                className="group w-full text-left justify-between transition-colors"
                style={{ color: "hsl(var(--muted-foreground))" }}
                onClick={() => handleQuickQuestion(question)}
              >
                <span className="flex items-center"><HelpCircle className="h-4 w-4 mr-2" />{question}</span>
                <span className="transition-transform group-hover:translate-x-0.5" style={{ color: "hsl(var(--muted-foreground))" }}>→</span>
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card className="border" style={{ backgroundColor: "hsl(var(--card))" }}>
          <CardHeader>
            <CardTitle style={{ color: "hsl(var(--foreground))" }}>Aide Rapide</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h4 className="font-medium" style={{ color: "hsl(var(--foreground))" }}>Sujets disponibles :</h4>
              <div className="text-sm space-y-1" style={{ color: "hsl(var(--muted-foreground))" }}>
                <p>• Droits du contribuable</p>
                <p>• Contrôles fiscaux</p>
                <p>• Recours et contestations</p>
                <p>• Délais de prescription</p>
                <p>• Secret professionnel</p>
                <p>• Délais de paiement</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-medium" style={{ color: "hsl(var(--foreground))" }}>Informations :</h4>
              <div className="text-sm space-y-1" style={{ color: "hsl(var(--muted-foreground))" }}>
                <p>• Basé sur la Charte 2025</p>
                <p>• Réponses documentées</p>
                <p>• Sources citées</p>
                <p>• Mise à jour régulière</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
