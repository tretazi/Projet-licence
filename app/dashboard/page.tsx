"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { User, AlertTriangle, CheckCircle, Mail, TrendingUp, BarChart3, MessageSquare } from "lucide-react"
import DashboardLayout from "@/components/dashboard-layout"
import ChatBot from "@/components/chatbot"

interface ContribuableData {
  revenu_annuel: number
  retards_paiement: number
  sanctions_passees: number
  chiffre_affaire: number
  secteur_activite: string
  localisation: string
  nb_controles: number
  niveau_risque: string
  email: string
}

interface PredictionResult {
  prediction: number
  probability: number
  recommendations: string[]
}

export default function Dashboard() {
  const [formData, setFormData] = useState<ContribuableData>({
    revenu_annuel: 40000000,
    retards_paiement: 1,
    sanctions_passees: 0,
    chiffre_affaire: 80000000,
    secteur_activite: "",
    localisation: "",
    nb_controles: 1,
    niveau_risque: "",
    email: "",
  })

  const [prediction, setPrediction] = useState<PredictionResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [emailSent, setEmailSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const response = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revenu_annuel: formData.revenu_annuel,
          retards_paiement: formData.retards_paiement,
          sanctions_passées: formData.sanctions_passees,
          secteur_activité: formData.secteur_activite,
          chiffre_affaire: formData.chiffre_affaire,
          localisation: formData.localisation,
          nb_controles: formData.nb_controles,
          niveau_risque: formData.niveau_risque
        })
      })

      if (!response.ok) throw new Error("Erreur lors de la prédiction")

      const data = await response.json()
      const recommendations = []
      if (formData.retards_paiement > 0) {
        recommendations.push(`Vous avez ${formData.retards_paiement} retard(s) de paiement. Veuillez régulariser.`)
      }
      if (formData.sanctions_passees > 0) {
        recommendations.push(`${formData.sanctions_passees} sanction(s) passée(s) détectée(s).`)
      }
      if (formData.niveau_risque === "Élevé") {
        recommendations.push("Niveau de risque élevé détecté. Vérification recommandée.")
      }
      setPrediction({
        prediction: data.prediction,
        probability: data.probability,
        recommendations,
      })
      // Sauvegarde la prédiction dans le localStorage pour les analytiques
      const history = JSON.parse(localStorage.getItem("taxalert_predictions") || "[]");
      history.push({
        date: new Date().toISOString(),
        prediction: data.prediction,
        probability: data.probability,
        formData
      });
      localStorage.setItem("taxalert_predictions", JSON.stringify(history));
    } catch (error: any) {
      alert("Erreur lors de la prédiction : " + error.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSendEmail = async () => {
    if (!formData.email) return;
    setEmailSent(true);
    const subject = "Alerte de non-conformité fiscale";
    const body = `Bonjour,\n\nSuite à l'analyse de votre dossier fiscal, notre système a détecté une situation de non-conformité. Nous vous invitons à régulariser votre situation dans les plus brefs délais afin d'éviter toute sanction ou pénalité conformément à la législation en vigueur.\n\nPour toute question ou assistance, n'hésitez pas à nous contacter.\n\nCordialement,\nL'équipe TaxAlert`;
    try {
      const response = await fetch("http://localhost:5000/send_email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          subject,
          body,
        }),
      });
      
      if (!response.ok) throw new Error("Erreur lors de l'envoi de l'e-mail");
      
      // Sauvegarder l'e-mail envoyé dans le localStorage
      const emailsSent = JSON.parse(localStorage.getItem("taxalert_emails_sent") || "[]");
      emailsSent.push({
        date: new Date().toISOString(),
        email: formData.email,
        subject,
        body
      });
      localStorage.setItem("taxalert_emails_sent", JSON.stringify(emailsSent));
    } catch (error: any) {
      alert("Erreur lors de l'envoi de l'e-mail : " + error.message);
    } finally {
      setTimeout(() => setEmailSent(false), 3000);
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold" style={{ color: "hsl(var(--foreground))" }}>Menu Principal</h1>
            <p className="text-muted-foreground">Système d'alerte proactive pour contribuables</p>
          </div>
  
        </div>

        <Tabs defaultValue="prediction" className="space-y-6">
          <TabsList className="border" style={{ backgroundColor: "hsl(var(--card))" }}>
            <TabsTrigger value="prediction" className="data-[state=active]:bg-[hsl(var(--secondary))]">
              <User className="h-4 w-4 mr-2" />
              Prédiction
            </TabsTrigger>
            <TabsTrigger value="chatbot" className="data-[state=active]:bg-[hsl(var(--secondary))]">
              <MessageSquare className="h-4 w-4 mr-2" />
              Assistant IA
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prediction" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Formulaire de saisie */}
              <Card className="border" style={{ backgroundColor: "hsl(var(--card))" }}>
                <CardHeader>
                  <CardTitle style={{ color: "hsl(var(--foreground))" }}>Données du Contribuable</CardTitle>
                  <CardDescription className="text-muted-foreground">
                    Saisissez les informations fiscales pour la prédiction
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Revenu Annuel (FCFA)</Label>
                        <Input
                          type="number"
                          value={formData.revenu_annuel}
                          onChange={(e) => setFormData((prev) => ({ ...prev, revenu_annuel: Number(e.target.value) }))}
                          className="border"
                          style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Chiffre d'Affaire (FCFA)</Label>
                        <Input
                          type="number"
                          value={formData.chiffre_affaire}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, chiffre_affaire: Number(e.target.value) }))
                          }
                          className="border"
                          style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Retards de Paiement</Label>
                        <Input
                          type="number"
                          value={formData.retards_paiement}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, retards_paiement: Number(e.target.value) }))
                          }
                          className="border"
                          style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Sanctions Passées</Label>
                        <Input
                          type="number"
                          value={formData.sanctions_passees}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, sanctions_passees: Number(e.target.value) }))
                          }
                          className="border"
                          style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Secteur d'Activité</Label>
                      <Select
                        value={formData.secteur_activite}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, secteur_activite: value }))}
                      >
                        <SelectTrigger className="border" style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}>
                          <SelectValue placeholder="Sélectionnez un secteur" />
                        </SelectTrigger>
                        <SelectContent className="border" style={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}>
                          <SelectItem value="Commerce">Commerce</SelectItem>
                          <SelectItem value="Agriculture">Agriculture</SelectItem>
                          <SelectItem value="Construction">Construction</SelectItem>
                          <SelectItem value="Services">Services</SelectItem>
                          <SelectItem value="Industrie">Industrie</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-muted-foreground">Localisation</Label>
                      <Select
                        value={formData.localisation}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, localisation: value }))}
                      >
                        <SelectTrigger className="border" style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}>
                          <SelectValue placeholder="Sélectionnez une ville" />
                        </SelectTrigger>
                        <SelectContent className="border" style={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}>
                          <SelectItem value="Yaoundé">Yaoundé</SelectItem>
                          <SelectItem value="Douala">Douala</SelectItem>
                          <SelectItem value="Bamenda">Bamenda</SelectItem>
                          <SelectItem value="Garoua">Garoua</SelectItem>
                          <SelectItem value="Buea">Buea</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Nombre de Contrôles</Label>
                        <Input
                          type="number"
                          value={formData.nb_controles}
                          onChange={(e) => setFormData((prev) => ({ ...prev, nb_controles: Number(e.target.value) }))}
                          className="border"
                          style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-muted-foreground">Niveau de Risque</Label>
                        <Select
                          value={formData.niveau_risque}
                          onValueChange={(value) => setFormData((prev) => ({ ...prev, niveau_risque: value }))}
                        >
                          <SelectTrigger className="border" style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}>
                            <SelectValue placeholder="Niveau de risque" />
                          </SelectTrigger>
                          <SelectContent className="border" style={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))" }}>
                            <SelectItem value="Faible">Faible</SelectItem>
                            <SelectItem value="Moyen">Moyen</SelectItem>
                            <SelectItem value="Élevé">Élevé</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-muted-foreground">E-mail du Contribuable</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                        className="border"
                        style={{ backgroundColor: "hsl(var(--secondary))", borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                        placeholder="contribuable@example.com"
                      />
                    </div>

                    <Button type="submit" className="w-full" style={{ backgroundColor: "hsl(var(--primary))" }} disabled={isLoading}>
                      {isLoading ? "Analyse en cours..." : "Analyser et Prédire"}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Résultats de prédiction */}
              <Card className="border" style={{ backgroundColor: "hsl(var(--card))" }}>
                <CardHeader>
                  <CardTitle style={{ color: "hsl(var(--foreground))" }}>Résultats de l'Analyse</CardTitle>
                  <CardDescription className="text-muted-foreground">Prédiction de conformité fiscale</CardDescription>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2" style={{ borderColor: "hsl(var(--primary))" }}></div>
                        <span className="text-muted-foreground">Analyse des données...</span>
                      </div>
                      <Progress value={60} className="bg-[hsl(var(--secondary))]" />
                    </div>
                  ) : prediction ? (
                    <div className="space-y-6">
                      <div className="text-center">
                        <div
                          className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full ${
                            prediction.prediction === 1
                              ? "border"
                              : "border"
                          }`}
                          style={{ backgroundColor: prediction.prediction === 1 ? "hsla(0 72% 51% / 0.2)" : "hsla(142 72% 29% / 0.2)", borderColor: prediction.prediction === 1 ? "hsl(0 62% 40%)" : "hsl(142 62% 25%)" }}>
                          {prediction.prediction === 1 ? (
                            <AlertTriangle className="h-5 w-5 text-red-400" />
                          ) : (
                            <CheckCircle className="h-5 w-5 text-green-400" />
                          )}
                          <span
                            className={`font-semibold ${
                              prediction.prediction === 1 ? "text-red-400" : "text-green-400"
                            }`}
                          >
                            {prediction.prediction === 1 ? "Non-Conforme" : "Conforme"}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-muted-foreground">Probabilité de non-conformité</span>
                          <span className="font-bold" style={{ color: "hsl(var(--foreground))" }}>{(prediction.probability * 100).toFixed(1)}%</span>
                        </div>
                        <Progress value={prediction.probability * 100} className="bg-[hsl(var(--secondary))]" />
                      </div>

                      {prediction.recommendations.length > 0 && (
                        <div className="space-y-2">
  <h4 className="font-semibold text-foreground">Recommandations</h4>
  <div className="space-y-2">
    {prediction.recommendations.map((rec, index) => (
      <Alert
        key={index}
        className="border"
        style={{
          backgroundColor: "hsla(48 96% 53% / 0.12)",
          borderColor: "hsla(77, 86%, 45%, 1.00)",
        }}
      >
        <AlertTriangle className="h-4 w-4 text-yellow-400" />
        <AlertDescription className="text-black">{rec}</AlertDescription>
      </Alert>
    ))}
  </div>
</div>

                      )}

                      {prediction && prediction.prediction === 1 && formData.email && (
                        <div className="space-y-4">
                          <Button
                            onClick={handleSendEmail}
                            className="w-full"
                            style={{ backgroundColor: "hsl(var(--primary))" }}
                            disabled={emailSent}
                          >
                            <Mail className="h-4 w-4 mr-2" />
                            {emailSent ? "E-mail envoyé !" : "Envoyer Alerte E-mail"}
                          </Button>
                          {emailSent && (
                            <Alert className="border" style={{ backgroundColor: "hsla(142 72% 29% / 0.12)", borderColor: "hsl(142 62% 25%)" }}>
                              <CheckCircle className="h-4 w-4 text-green-400" />
                              <AlertDescription className="text-green-200">
                                E-mail d'alerte envoyé à {formData.email}
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <TrendingUp className="h-12 w-12 text-slate-600 mx-auto mb-4" />
                      <p className="text-slate-400">Remplissez le formulaire pour obtenir une prédiction</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="chatbot">
            <ChatBot />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}
