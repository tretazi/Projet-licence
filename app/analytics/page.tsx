"use client"

import React, { useEffect, useState } from "react";

interface PredictionHistory {
  date: string;
  prediction: number;
  probability: number;
  formData: any;
}

export default function AnalyticsPage() {
  const [history, setHistory] = useState<PredictionHistory[]>([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("taxalert_predictions") || "[]");
    setHistory(data.reverse()); // plus récent en haut
  }, []);

  const total = history.length;
  const nonConformes = history.filter(h => h.prediction === 1).length;
  const conformes = total - nonConformes;
  const tauxNonConformes = total ? ((nonConformes / total) * 100).toFixed(1) : 0;

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: "hsl(var(--background))" }}>
      <h1 className="text-3xl font-bold mb-4" style={{ color: "hsl(var(--foreground))" }}>Analytiques</h1>
      <p className="mb-8" style={{ color: "hsl(var(--muted-foreground))" }}>Statistiques dynamiques sur les prédictions réalisées.</p>
      <div className="rounded-lg p-6 w-full max-w-2xl space-y-4 border" style={{ backgroundColor: "hsl(var(--card))" }}>
        <div className="flex justify-between" style={{ color: "hsl(var(--foreground))" }}>
          <span>Total de prédictions :</span>
          <span>{total}</span>
        </div>
        <div className="flex justify-between" style={{ color: "hsl(142 72% 45%)" }}>
          <span>Conformes :</span>
          <span>{conformes}</span>
        </div>
        <div className="flex justify-between" style={{ color: "hsl(0 84% 60%)" }}>
          <span>Non-conformes :</span>
          <span>{nonConformes}</span>
        </div>
        <div className="flex justify-between" style={{ color: "hsl(var(--primary))" }}>
          <span>Taux de non-conformité :</span>
          <span>{tauxNonConformes}%</span>
        </div>
        <hr className="my-4" />
        <h2 className="text-xl font-semibold mb-2" style={{ color: "hsl(var(--foreground))" }}>Historique des prédictions</h2>
        <div className="max-h-64 overflow-y-auto space-y-2">
          {history.length === 0 ? (
            <p className="text-center" style={{ color: "hsl(var(--muted-foreground))" }}>Aucune statistique disponible pour le moment.</p>
          ) : (
            history.map((h, idx) => (
              <div key={idx} className="flex justify-between border-b py-1" style={{ color: "hsl(var(--muted-foreground))" }}>
                <span>{new Date(h.date).toLocaleString()}</span>
                <span style={{ color: h.prediction === 1 ? "hsl(0 84% 60%)" : "hsl(142 72% 45%)" }}>
                  {h.prediction === 1 ? "Non-conforme" : "Conforme"}
                </span>
                <span>{(h.probability * 100).toFixed(1)}%</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
} 