
"use client"

import { Button } from "@/components/ui/button"
import { X } from "lucide-react"
import Link from "next/link"

interface SupportHintBannerProps {
  onDismiss: () => void
}

export function SupportHintBanner({ onDismiss }: SupportHintBannerProps) {
  const handleSupport = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Support_Hint_geklickt', {
        seite: 'Glossar'
      })
    }
  }

  const handleDismiss = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Support_Hint_geschlossen', {
        seite: 'Glossar'
      })
    }
    onDismiss()
  }

  return (
    <div className="relative bg-gradient-to-r from-teal-500/10 to-emerald-600/10 border border-teal-500/20 rounded-lg p-4 mb-6 animate-in fade-in slide-in-from-top duration-500">
      <button
        onClick={handleDismiss}
        className="absolute top-2 right-2 text-muted-foreground hover:text-foreground transition-colors"
        aria-label="Schließen"
      >
        <X className="w-4 h-4" />
      </button>
      <div className="pr-8">
        <p className="text-sm font-medium mb-2">
          💡 Diese Infos sind <span className="font-bold">kostenlos</span> – aber nicht <span className="font-bold">umsonst</span> 💙
        </p>
        <p className="text-xs text-muted-foreground mb-3">
          Wir investieren Zeit und Herzblut in dieses Glossar. Wenn es dir hilft, freuen wir uns über deine Unterstützung!
        </p>
        <Link href="/support" onClick={handleSupport}>
          <Button size="sm" variant="default" className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700">
            ☕ Kaffee ausgeben (ab 3€)
          </Button>
        </Link>
      </div>
    </div>
  )
}
