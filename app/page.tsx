"use client"

import { useState } from "react"
import { Editor } from "@/components/editor"
import { ChatSidebar } from "@/components/chat-sidebar"
import { PreviewModal } from "@/components/preview-modal"

export default function Home() {
  const [selectedText, setSelectedText] = useState("")
  const [aiSuggestion, setAiSuggestion] = useState("")
  const [showPreview, setShowPreview] = useState(false)
  const [editorContent, setEditorContent] = useState("")

  const handleTextSelection = (text: string) => {
    setSelectedText(text)
  }

  const handleAiEdit = async (text: string, action: string) => {
    console.log("[v0] AI edit requested:", { text, action })

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `Please ${action} this text`,
          selectedText: text,
          action: action,
          messages: [],
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI response")
      }

      const data = await response.json()
      setAiSuggestion(data.message)
      setShowPreview(true)
    } catch (error) {
      console.error("[v0] AI edit error:", error)
      // Fallback to mock response
      const mockSuggestion = `AI-edited version of: "${text}" with action: ${action}`
      setAiSuggestion(mockSuggestion)
      setShowPreview(true)
    }
  }

  const handleConfirmEdit = (newText: string) => {
    // Replace selected text in editor content
    if (selectedText && editorContent.includes(selectedText)) {
      const updatedContent = editorContent.replace(selectedText, newText)
      setEditorContent(updatedContent)
    }

    console.log("[v0] Confirming edit:", newText)
    setShowPreview(false)
    setSelectedText("")
    setAiSuggestion("")
  }

  const handleCancelEdit = () => {
    setShowPreview(false)
    setSelectedText("")
    setAiSuggestion("")
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col">
        <header className="border-b border-border p-4">
          <h1 className="text-xl font-semibold text-foreground">Live Collaborative Editor</h1>
          <p className="text-sm text-muted-foreground">AI-powered editing with web search capabilities</p>
        </header>

        <div className="flex-1 relative">
          <Editor
            content={editorContent}
            onContentChange={setEditorContent}
            onTextSelection={handleTextSelection}
            onAiEdit={handleAiEdit}
          />
        </div>

        <footer className="border-t border-border p-3 bg-muted/30">
          <p className="text-xs text-muted-foreground text-center">
            Designed and built by <span className="font-medium text-foreground">Shivam Kumar Singh</span> | 12104927
          </p>
        </footer>
      </div>

      {/* Chat Sidebar */}
      <ChatSidebar onInsertText={(text) => setEditorContent((prev) => prev + "\n\n" + text)} />

      {/* Preview Modal */}
      {showPreview && (
        <PreviewModal
          originalText={selectedText}
          suggestedText={aiSuggestion}
          onConfirm={() => handleConfirmEdit(aiSuggestion)}
          onCancel={handleCancelEdit}
        />
      )}
    </div>
  )
}
