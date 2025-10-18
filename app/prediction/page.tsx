"use client"

import { useMemo, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Upload, BarChart2, MessageSquare } from "lucide-react"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Cell } from "recharts"

type CsvResult = {
  total: number
  positives: number
  negatives: number
  probabilities: number[]
  prob_distribution_bins: number[]
  prob_distribution_counts: number[]
  rows: Array<Record<string, any>>
  accuracy?: number | null
  accuracy_percent?: number | null
  confusion_matrix?: { tp: number; tn: number; fp: number; fn: number } | null
}

export default function PredictionPage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<CsvResult | null>(null)

  const handleUpload = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const form = new FormData()
      form.append("file", file)
      const res = await fetch("http://localhost:5000/predict_csv", {
        method: "POST",
        body: form,
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data?.error || "Erreur serveur")
      }
      setResult(data as CsvResult)
    } catch (e: any) {
      setError(e.message || "Erreur inconnue")
    } finally {
      setLoading(false)
    }
  }

  const summary = useMemo(() => {
    if (!result) return null
    return [
      { key: "Total", value: result.total },
      { key: "À risque (1)", value: result.positives },
      { key: "Faible risque (0)", value: result.negatives },
    ]
  }, [result])

  const classChartData = useMemo(() => {
    if (!result) return []
    return [
      { name: "À risque", value: result.positives },
      { name: "Faible risque", value: result.negatives },
    ]
  }, [result])

  const probChartData = useMemo(() => {
    if (!result) return []
    return result.prob_distribution_counts.map((count, idx) => ({
      bin: `${Math.round(result.prob_distribution_bins[idx] * 100)}-${Math.round(
        result.prob_distribution_bins[idx + 1] * 100
      )}%`,
      count,
    }))
  }, [result])

  const scoreStats = useMemo(() => {
    if (!result || !result.probabilities?.length) return null
    const probs = result.probabilities
    const avg = probs.reduce((a, b) => a + b, 0) / probs.length
    const min = Math.min(...probs)
    const max = Math.max(...probs)
    return {
      avg: Math.round(avg * 100),
      min: Math.round(min * 100),
      max: Math.round(max * 100),
    }
  }, [result])

  // Removed line chart per request

  return (
    <div className="space-y-6" style={{ backgroundColor: "hsl(var(--background))" }}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Prédiction par CSV</h1>
        <a href="/chatbot">
          <Button variant="outline">
            <MessageSquare className="h-4 w-4 mr-2" /> Assistant IA
          </Button>
        </a>
      </div>

      <Card className="bg-white text-black border border-neutral-200">
        <CardHeader>
          <CardTitle>Importer un fichier CSV</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Input
              type="file"
              accept=".csv"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="border border-neutral-300"
              style={{ backgroundColor: "#fff", color: "#000" }}
            />
            <Button onClick={handleUpload} disabled={!file || loading} className="hover:opacity-95" style={{ backgroundColor: "hsl(var(--primary))" }}>
              <Upload className="h-4 w-4 mr-2" />
              {loading ? "Analyse en cours..." : "Lancer la prédiction"}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Colonnes requises: revenu_annuel, retards_paiement, sanctions_passées, secteur_activité, chiffre_affaire, localisation, nb_controles, niveau_risque
          </p>
          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
        </CardContent>
      </Card>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-1 bg-white text-black border border-neutral-200">
            <CardHeader>
              <CardTitle>Résumé</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {summary?.map((item) => (
                <div key={item.key} className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{item.key}</span>
                  <Badge variant="outline">{item.value}</Badge>
                </div>
              ))}
              {result?.accuracy_percent != null && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Accuracy</span>
                  <Badge variant="outline">{result.accuracy_percent}%</Badge>
                </div>
              )}
              {result?.confusion_matrix && (
                <div className="mt-2 grid grid-cols-2 gap-2 text-center text-xs">
                  <div className="rounded-md border border-border/50 p-2">
                    <div className="text-muted-foreground">TP</div>
                    <div className="text-base font-semibold">{result.confusion_matrix.tp}</div>
                  </div>
                  <div className="rounded-md border border-border/50 p-2">
                    <div className="text-muted-foreground">FP</div>
                    <div className="text-base font-semibold">{result.confusion_matrix.fp}</div>
                  </div>
                  <div className="rounded-md border border-border/50 p-2">
                    <div className="text-muted-foreground">FN</div>
                    <div className="text-base font-semibold">{result.confusion_matrix.fn}</div>
                  </div>
                  <div className="rounded-md border border-border/50 p-2">
                    <div className="text-muted-foreground">TN</div>
                    <div className="text-base font-semibold">{result.confusion_matrix.tn}</div>
                  </div>
                </div>
              )}
              {scoreStats && (
                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="rounded-md border border-border/50 p-2 text-center">
                    <div className="text-xs text-muted-foreground">Score moyen</div>
                    <div className="text-lg font-semibold">{scoreStats.avg}%</div>
                  </div>
                  <div className="rounded-md border border-border/50 p-2 text-center">
                    <div className="text-xs text-muted-foreground">Min</div>
                    <div className="text-lg font-semibold">{scoreStats.min}%</div>
                  </div>
                  <div className="rounded-md border border-border/50 p-2 text-center">
                    <div className="text-xs text-muted-foreground">Max</div>
                    <div className="text-lg font-semibold">{scoreStats.max}%</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 bg-white text-black border border-neutral-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart2 className="h-4 w-4" /> Répartition des classes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{ classes: { label: "Classes" } }}
                className="w-full h-[300px] p-2 rounded-md border"
                style={{ backgroundColor: "#fff", borderColor: "#e5e7eb" }}
              >
                <BarChart data={classChartData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="value" radius={6}>
                    {classChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.name === "À risque" ? "hsl(0 84% 60%)" : "hsl(142 72% 29%)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card className="lg:col-span-3 bg-white text-black border border-neutral-200">
            <CardHeader>
              <CardTitle>Distribution des probabilités</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer
                config={{ bins: { label: "Probabilités", color: "hsl(var(--primary))" } }}
                className="w-full h-[320px] p-2 rounded-md border"
                style={{ backgroundColor: "#fff", borderColor: "#e5e7eb" }}
              >
                <BarChart data={probChartData}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="bin" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-bins)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}


