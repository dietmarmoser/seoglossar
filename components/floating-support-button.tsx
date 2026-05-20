
"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart } from "lucide-react"

export function FloatingSupportButton() {
  const [isHovered, setIsHovered] = useState(false)

  const handleClick = () => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'Floating_Button_geklickt', {
        seite: window.location.pathname
      })
    }
  }

  return (
    <Link href="/support" onClick={handleClick}>
      <Button
        className="fixed bottom-6 right-6 rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 z-40 group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Unterstütze uns"
      >
        <Heart 
          className={`w-6 h-6 transition-all duration-300 ${
            isHovered ? "fill-white scale-110" : "fill-none"
          }`}
        />
      </Button>
      {isHovered && (
        <div className="fixed bottom-6 right-24 bg-foreground text-background px-4 py-2 rounded-lg shadow-lg text-sm font-medium whitespace-nowrap z-40 animate-in fade-in slide-in-from-right-2 duration-200">
          ☕ Kaffee ausgeben?
        </div>
      )}
    </Link>
  )
}
