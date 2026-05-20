
"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function ExitIntentModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [hasShown, setHasShown] = useState(false)

  useEffect(() => {
    // Check if modal was shown in the last 7 days
    const lastShown = localStorage.getItem("exitIntentLastShown")
    if (lastShown) {
      const daysSinceShown = (Date.now() - parseInt(lastShown)) / (1000 * 60 * 60 * 24)
      if (daysSinceShown < 7) {
        setHasShown(true)
        return
      }
    }

    // Exit intent detection
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !hasShown && !isOpen) {
        setIsOpen(true)
        setHasShown(true)
        localStorage.setItem("exitIntentLastShown", Date.now().toString())
        
        // Track with Google Analytics
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('event', 'Exit_Intent_angezeigt', {
            seite: 'Glossar'
          })
        }
      }
    }

    document.addEventListener("mouseleave", handleMouseLeave)
    return () => document.removeEventListener("mouseleave", handleMouseLeave)
  }, [hasShown, isOpen])

  const handleSupport = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Exit_Intent_Unterstützung_geklickt', {
        seite: 'Glossar'
      })
    }
    setIsOpen(false)
  }

  const handleFeedback = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Exit_Intent_Feedback_geklickt', {
        seite: 'Glossar'
      })
    }
    setIsOpen(false)
  }

  const handleClose = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Exit_Intent_abgelehnt', {
        seite: 'Glossar'
      })
    }
    setIsOpen(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Moment mal! 🤔</DialogTitle>
          <DialogDescription className="text-base space-y-4 pt-2">
            <p className="text-foreground">
              Bevor du gehst... War das <span className="font-semibold">hilfreich</span>?
            </p>
            <div className="space-y-2 text-muted-foreground">
              <p>☕ Falls ja: Kauf uns 'nen Kaffee</p>
              <p>🙏 Falls nein: Sag uns warum!</p>
            </div>
            <p className="text-xs text-muted-foreground italic">
              Dieses Glossar ist kostenlos – aber nicht umsonst. Jede Unterstützung hilft uns, es weiter zu verbessern!
            </p>
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 mt-4">
          <Link href="/support" onClick={handleSupport}>
            <Button className="w-full bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-600 hover:to-emerald-700">
              ☕ Für 3€ unterstützen
            </Button>
          </Link>
          <div className="flex gap-2">
            <Link href="/support" onClick={handleFeedback} className="flex-1">
              <Button variant="outline" className="w-full">
                💬 Feedback geben
              </Button>
            </Link>
            <Button variant="ghost" onClick={handleClose} className="flex-1">
              Nein danke
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
