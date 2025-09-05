"use client"

import { useEditor, EditorContent } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { useEffect, useState } from "react"
import { FloatingToolbar } from "./floating-toolbar"

interface EditorProps {
  content: string
  onContentChange: (content: string) => void
  onTextSelection: (text: string) => void
  onAiEdit: (text: string, action: string) => void
}

export function Editor({ content, onContentChange, onTextSelection, onAiEdit }: EditorProps) {
  const [showToolbar, setShowToolbar] = useState(false)
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 })
  const [selectedText, setSelectedText] = useState("")

  const editor = useEditor({
    extensions: [StarterKit],
    content: content || "<p>Start typing your document here...</p>",
    onUpdate: ({ editor }) => {
      onContentChange(editor.getHTML())
    },
    onSelectionUpdate: ({ editor }) => {
      const { from, to } = editor.state.selection
      const text = editor.state.doc.textBetween(from, to, " ")

      if (text.trim().length > 0) {
        setSelectedText(text)
        onTextSelection(text)

        // Calculate toolbar position
        const { view } = editor
        const start = view.coordsAtPos(from)
        const end = view.coordsAtPos(to)

        setToolbarPosition({
          x: (start.left + end.left) / 2,
          y: start.top - 60,
        })
        setShowToolbar(true)
      } else {
        setShowToolbar(false)
        setSelectedText("")
      }
    },
    immediatelyRender: false, // 👈 prevents SSR hydration mismatch
  })

  // Keep editor content synced
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  const handleToolbarAction = (action: string) => {
    if (selectedText) {
      onAiEdit(selectedText, action)
      setShowToolbar(false)
    }
  }

  if (!editor) return null // 👈 ensures nothing renders until client init

  return (
    <div className="relative h-full">
      <div className="h-full overflow-auto">
        <EditorContent
          editor={editor}
          className="h-full min-h-full prose prose-sm max-w-none p-6 focus:outline-none"
        />
      </div>

      {showToolbar && (
        <FloatingToolbar
          position={toolbarPosition}
          onAction={handleToolbarAction}
          onClose={() => setShowToolbar(false)}
        />
      )}
    </div>
  )
}
