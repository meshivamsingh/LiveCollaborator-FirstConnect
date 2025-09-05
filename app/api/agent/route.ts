import { type NextRequest, NextResponse } from "next/server"

const SERPER_API_KEY = "38016f4857d787bc6c4988676bea211bc6af690e"
const GOOGLE_AI_API_KEY = "AIzaSyC44iY0-UQBLkhY-lnzM86GtB2UGnsguNI"

interface SearchResult {
  title: string
  link: string
  snippet: string
}

async function performWebSearch(query: string): Promise<SearchResult[]> {
  try {
    const response = await fetch("https://google.serper.dev/search", {
      method: "POST",
      headers: {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: query,
        num: 5,
      }),
    })

    if (!response.ok) {
      throw new Error(`Serper API error: ${response.status}`)
    }

    const data = await response.json()

    return (
      data.organic?.map((result: any) => ({
        title: result.title,
        link: result.link,
        snippet: result.snippet,
      })) || []
    )
  } catch (error) {
    console.error("[v0] Web search error:", error)
    return []
  }
}

async function generateAIResponse(prompt: string, searchResults?: SearchResult[]): Promise<string> {
  try {
    let enhancedPrompt = prompt

    if (searchResults && searchResults.length > 0) {
      const searchContext = searchResults
        .map((result, index) => `${index + 1}. ${result.title}\n${result.snippet}\nSource: ${result.link}`)
        .join("\n\n")

      enhancedPrompt = `Based on the following search results, please answer the user's question: "${prompt}"

Search Results:
${searchContext}

Please provide a comprehensive answer based on this information and cite sources when relevant.`
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent?key=${GOOGLE_AI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: enhancedPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024,
          },
        }),
      },
    )

    if (!response.ok) {
      throw new Error(`Google AI API error: ${response.status}`)
    }

    const data = await response.json()
    return data.candidates[0]?.content?.parts[0]?.text || "I apologize, but I could not generate a response."
  } catch (error) {
    console.error("[v0] AI generation error:", error)
    return "I apologize, but I encountered an error while generating a response."
  }
}

function detectSearchIntent(message: string): boolean {
  const searchKeywords = [
    "search",
    "find",
    "look up",
    "latest",
    "recent",
    "news",
    "current",
    "what is",
    "who is",
    "when did",
    "how to",
    "information about",
    "tell me about",
    "research",
    "facts about",
  ]

  const lowerMessage = message.toLowerCase()
  return searchKeywords.some((keyword) => lowerMessage.includes(keyword))
}

export async function POST(request: NextRequest) {
  try {
    const { message, action } = await request.json()

    // Determine if we need to perform a web search
    const needsSearch = action === "search" || detectSearchIntent(message)

    let searchResults: SearchResult[] = []
    let aiResponse: string

    if (needsSearch) {
      console.log("[v0] Performing web search for:", message)
      searchResults = await performWebSearch(message)
      aiResponse = await generateAIResponse(message, searchResults)
    } else {
      aiResponse = await generateAIResponse(message)
    }

    return NextResponse.json({
      message: aiResponse,
      searchResults: searchResults.length > 0 ? searchResults : undefined,
      usedSearch: needsSearch,
    })
  } catch (error) {
    console.error("[v0] Agent API error:", error)
    return NextResponse.json({ error: "Failed to process agent request" }, { status: 500 })
  }
}
