"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Home, Users, BarChart3, Mail, MessageSquare, Menu, X, Bell, Shield, Upload } from "lucide-react"

interface DashboardLayoutProps {
  children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigation = [
    { name: "Tableau de Bord", href: "/dashboard", icon: Home, current: true },
    { name: "Analytiques", href: "/analytics", icon: BarChart3, current: false },
    { name: "E-mails", href: "/emails", icon: Mail, current: false },
    { name: "Prédiction", href: "/prediction", icon: Upload, current: false },
    // Onglet Configuration supprimé
  ]

  return (
    <div className="min-h-screen" style={{ backgroundColor: "hsl(var(--background))" }}>
      {/* Sidebar mobile */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? "block" : "hidden"}`}>
        <div className="fixed inset-0" style={{ backgroundColor: "hsla(var(--background),0.8)" }} onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 w-64" style={{ backgroundColor: "hsl(var(--card))" }} className="border-r" >
          <div className="flex items-center justify-between p-4">
            <h2 className="text-lg font-semibold" style={{ color: "hsl(var(--foreground))" }}>Menu</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(false)}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
          <nav className="px-4 space-y-2">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  item.current ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </a>
            ))}
          </nav>
        </div>
      </div>

      {/* Sidebar desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:block">
        <div className="flex flex-col h-full border-r" style={{ backgroundColor: "hsl(var(--card))" }}>
          <div className="flex items-center space-x-3 p-6 border-b">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg" style={{ backgroundColor: "hsl(var(--primary))" }}>
              <Shield className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ color: "hsl(var(--foreground))" }}>TaxAlert</h1>
              <p className="text-xs text-muted-foreground">Système Proactif</p>
            </div>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  item.current ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </a>
            ))}
          </nav>

          <div className="p-4 border-t">
            <div className="flex items-center space-x-3 p-3 rounded-lg" style={{ backgroundColor: "hsl(var(--secondary))" }}>
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "hsl(142 72% 45%)" }}></div>
              <div className="flex-1">
                <p className="text-sm font-medium" style={{ color: "hsl(var(--foreground))" }}>Modèle IA</p>
                <p className="text-xs text-muted-foreground">Logistic Regression actif</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <div className="sticky top-0 z-40 border-b" style={{ backgroundColor: "hsla(var(--card),0.95)" }}>
          <div className="flex items-center justify-between px-4 py-4">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                className="lg:hidden text-muted-foreground hover:text-foreground"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <div className="hidden lg:block">
                <Badge variant="outline" className="border-green-600 text-green-400">
                  <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: "hsl(142 72% 45%)" }}></div>
                  Système Opérationnel
                </Badge>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <Bell className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
