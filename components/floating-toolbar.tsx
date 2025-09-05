"use client"

import { Button } from "@/components/ui/button"
import { Wand2, Scissors, ArrowUpDown, Table } from "lucide-react"

interface FloatingToolbarProps {
  position: { x: number; y: number }
  onAction: (action: string) => void
  onClose: () => void
}

export function FloatingToolbar({ position, onAction, onClose }: FloatingToolbarProps) {
  const actions = [
    { id: "shorten", label: "Shorten", icon: Scissors },
    { id: "lengthen", label: "Lengthen", icon: ArrowUpDown },
    { id: "improve", label: "Improve", icon: Wand2 },
    { id: "table", label: "To Table", icon: Table },
  ]

  return (
    <div
      className="floating-toolbar fixed z-50"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        transform: "translateX(-50%)",
      }}
    >
      {actions.map((action) => {
        const Icon = action.icon
        return (
          <Button
            key={action.id}
            variant="ghost"
            size="sm"
            onClick={() => onAction(action.id)}
            className="h-8 w-8 p-0 hover:bg-accent hover:text-accent-foreground"
            title={action.label}
          >
            <Icon className="h-4 w-4" />
          </Button>
        )
      })}
    </div>
  )
}
