import { type NextRequest, NextResponse } from "next/server"

const GOOGLE_AI_API_KEY = "AIzaSyC44iY0-UQBLkhY-lnzM86GtB2UGnsguNI"

export async function POST(request: NextRequest) {
  try {
    const { message, messages, selectedText, action } = await request.json()

    // Build conversation context
    const conversationHistory = messages
      .slice(-5) // Keep last 5 messages for context
      .map((msg: any) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }))

    let enhancedMessage = message
    if (selectedText && action) {
      const actionPrompts = {
        shorten: `Please make this text shorter and more concise while keeping the main meaning: "${selectedText}"`,
        lengthen: `Please expand and elaborate on this text with more details: "${selectedText}"`,
        improve: `Please improve the writing quality, grammar, and clarity of this text: "${selectedText}"`,
        table: `Please convert this text into a well-formatted table: "${selectedText}"`,
      }
      enhancedMessage = actionPrompts[action as keyof typeof actionPrompts] || message
    }

    // Add current message
    conversationHistory.push({
      role: "user",
      parts: [{ text: enhancedMessage }],
    })

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GOOGLE_AI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: conversationHistory,
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE",
            },
          ],
        }),
      },
    )

    if (!response.ok) {
      throw new Error(`Google AI API error: ${response.status}`)
    }

    const data = await response.json()

    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
      throw new Error("Invalid response from Google AI API")
    }

    const aiMessage = data.candidates[0].content.parts[0].text

    return NextResponse.json({ message: aiMessage })
  } catch (error) {
    console.error("[v0] Chat API error:", error)
    return NextResponse.json({ error: "Failed to process chat message" }, { status: 500 })
  }
}
