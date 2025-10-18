"use client"
import React, { useEffect, useState } from "react";

interface EmailSent {
  date: string;
  email: string;
  subject: string;
  body: string;
}

export default function EmailsPage() {
  const [emails, setEmails] = useState<EmailSent[]>([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("taxalert_emails_sent") || "[]");
    setEmails(data.reverse()); // plus récent en haut
  }, []);

  return (
    <div className="min-h-screen p-8" style={{ backgroundColor: "hsl(var(--background))" }}>
      <h1 className="text-3xl font-bold mb-4" style={{ color: "hsl(var(--foreground))" }}>Gestion des E-mails</h1>
      <p className="mb-8" style={{ color: "hsl(var(--muted-foreground))" }}>Gérez ici l'envoi et l'historique des e-mails d'alerte fiscale.</p>
      <div className="rounded-lg p-6 w-full max-w-2xl border" style={{ backgroundColor: "hsl(var(--card))" }}>
        {emails.length === 0 ? (
          <p className="text-center" style={{ color: "hsl(var(--muted-foreground))" }}>Aucun e-mail envoyé pour le moment.</p>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {emails.map((mail, idx) => (
              <div key={idx} className="border-b pb-2 mb-2">
                <div className="flex justify-between text-xs mb-1" style={{ color: "hsl(var(--muted-foreground))" }}>
                  <span>{new Date(mail.date).toLocaleString()}</span>
                  <span>{mail.email}</span>
                </div>
                <div className="font-semibold" style={{ color: "hsl(var(--foreground))" }}>{mail.subject}</div>
                <div className="text-sm mt-1 whitespace-pre-line" style={{ color: "hsl(var(--muted-foreground))" }}>
                  {mail.body.length > 120 ? mail.body.slice(0, 120) + "..." : mail.body}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 