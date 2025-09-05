"use client"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Check, X } from "lucide-react"

interface PreviewModalProps {
  originalText: string
  suggestedText: string
  onConfirm: () => void
  onCancel: () => void
}

export function PreviewModal({ originalText, suggestedText, onConfirm, onCancel }: PreviewModalProps) {
  return (
    <Dialog open={true} onOpenChange={() => onCancel()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>AI Suggestion Preview</DialogTitle>
          <DialogDescription>Review the AI's suggested changes to your text.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Original:</h4>
            <div className="p-3 bg-muted rounded-md text-sm">{originalText}</div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-muted-foreground mb-2">AI Suggestion:</h4>
            <div className="p-3 bg-accent/10 border border-accent/20 rounded-md text-sm">{suggestedText}</div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel}>
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button onClick={onConfirm} className="bg-accent text-accent-foreground hover:bg-accent/80">
            <Check className="h-4 w-4 mr-2" />
            Apply Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
