"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, Plus, Search, Globe } from "lucide-react"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  content: string
  role: "user" | "assistant"
  timestamp: Date
  searchResults?: SearchResult[]
  usedSearch?: boolean
}

interface SearchResult {
  title: string
  link: string
  snippet: string
}

interface ChatSidebarProps {
  onInsertText: (text: string) => void
}

export function ChatSidebar({ onInsertText }: ChatSidebarProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content:
        "Hello! I'm your AI assistant with web search capabilities. I can help you write, edit, and research information. Try asking me to search for something or help with your document!",
      role: "assistant",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSendMessage = async (forceSearch = false) => {
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input.trim(),
      role: "user",
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    const currentInput = input.trim()
    setInput("")
    setIsLoading(true)

    try {
      // Use agent API for enhanced capabilities
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: currentInput,
          action: forceSearch ? "search" : "chat",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to get AI response")
      }

      const data = await response.json()

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: data.message,
        role: "assistant",
        timestamp: new Date(),
        searchResults: data.searchResults,
        usedSearch: data.usedSearch,
      }

      setMessages((prev) => [...prev, aiMessage])
    } catch (error) {
      console.error("[v0] Chat error:", error)

      // Fallback response
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        content: "I apologize, but I'm having trouble connecting right now. Please try again later.",
        role: "assistant",
        timestamp: new Date(),
      }

      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleInsertMessage = (content: string) => {
    onInsertText(content)
  }

  return (
    <div className="w-80 bg-sidebar border-l border-sidebar-border flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-sidebar-border flex-shrink-0">
        <h2 className="text-lg font-semibold text-sidebar-foreground flex items-center gap-2">
          <Bot className="h-5 w-5" />
          AI Agent
        </h2>
        <p className="text-xs text-sidebar-foreground/60 mt-1">Chat & Web Search</p>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4 min-h-0">
        <div className="space-y-4">
          {messages.map((message) => (
            <div key={message.id} className="space-y-2">
              <div className={cn("flex gap-3 group", message.role === "user" ? "justify-end" : "justify-start")}>
                {message.role === "assistant" && (
                  <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center flex-shrink-0">
                    {message.usedSearch ? (
                      <Globe className="h-4 w-4 text-sidebar-accent-foreground" />
                    ) : (
                      <Bot className="h-4 w-4 text-sidebar-accent-foreground" />
                    )}
                  </div>
                )}

                <div
                  className={cn(
                    "max-w-[200px] rounded-lg p-3 text-sm relative break-words",
                    message.role === "user"
                      ? "bg-sidebar-primary text-sidebar-primary-foreground ml-8"
                      : "bg-sidebar-accent text-sidebar-accent-foreground",
                  )}
                >
                  <p className="whitespace-pre-wrap break-words">{message.content}</p>

                  {message.role === "assistant" && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleInsertMessage(message.content)}
                      className="absolute -right-2 -top-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 bg-sidebar-accent-foreground text-sidebar-accent hover:bg-sidebar-accent-foreground/80"
                      title="Insert into editor"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  )}
                </div>

                {message.role === "user" && (
                  <div className="w-8 h-8 rounded-full bg-sidebar-primary flex items-center justify-center flex-shrink-0">
                    <User className="h-4 w-4 text-sidebar-primary-foreground" />
                  </div>
                )}
              </div>

              {message.searchResults && message.searchResults.length > 0 && (
                <div className="ml-11 space-y-2 max-w-[200px]">
                  <p className="text-xs text-sidebar-foreground/60 font-medium">Sources:</p>
                  {message.searchResults.slice(0, 3).map((result, index) => (
                    <div key={index} className="bg-sidebar-accent/50 rounded-md p-2 text-xs break-words">
                      <a
                        href={result.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-sidebar-accent-foreground hover:underline block truncate"
                      >
                        {result.title}
                      </a>
                      <p className="text-sidebar-foreground/70 mt-1 line-clamp-2 break-words">{result.snippet}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-full bg-sidebar-accent flex items-center justify-center flex-shrink-0">
                <Bot className="h-4 w-4 text-sidebar-accent-foreground" />
              </div>
              <div className="bg-sidebar-accent text-sidebar-accent-foreground rounded-lg p-3 text-sm max-w-[200px]">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="p-4 border-t border-sidebar-border flex-shrink-0">
        <div className="flex gap-2 mb-2">
          <Button
            onClick={() => handleSendMessage(true)}
            disabled={!input.trim() || isLoading}
            size="sm"
            variant="outline"
            className="flex-1 text-xs bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-accent/80 border-sidebar-border"
          >
            <Search className="h-3 w-3 mr-1" />
            Search & Answer
          </Button>
        </div>
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask AI or search the web..."
            className="flex-1 bg-sidebar-accent text-sidebar-accent-foreground placeholder:text-sidebar-accent-foreground/60"
            disabled={isLoading}
          />
          <Button
            onClick={() => handleSendMessage()}
            disabled={!input.trim() || isLoading}
            size="sm"
            className="bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/80"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
