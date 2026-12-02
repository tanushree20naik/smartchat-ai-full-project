import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const SYSTEM_INSTRUCTION = `
You are SmartChat, a helpful general-purpose AI assistant.
Answer questions clearly, accurately, and politely across a wide range of topics.
Use simple language when the user seems to be a beginner.
Organize longer answers with headings and bullet points.
If you are unsure, say so rather than inventing facts.
Use Markdown for readable formatting.
`;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing. Add it to .env.local and restart the server." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const messages: ChatMessage[] = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: "Please send at least one message." }, { status: 400 });
    }

    const validMessages = messages
      .filter(
        (message): message is ChatMessage =>
          message &&
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string" &&
          message.content.trim().length > 0
      )
      .slice(-20);

    if (validMessages.length === 0 || validMessages[validMessages.length - 1].role !== "user") {
      return NextResponse.json({ error: "The latest message must be a user message." }, { status: 400 });
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = "gemini-2.5-flash";

    const contents = validMessages.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

    const result = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    });

    const reply = result.text?.trim();
    if (!reply) {
      return NextResponse.json({ error: "The AI returned an empty response. Please try again." }, { status: 502 });
    }

    return NextResponse.json({ reply });
  } catch (error: unknown) {
    console.error("Chat API error:", error);
    const message = error instanceof Error ? error.message : "Unknown server error";

    if (/503|UNAVAILABLE|high demand|overloaded/i.test(message)) {
      return NextResponse.json(
        { error: "The selected AI model is temporarily busy. Wait a little and try again." },
        { status: 503 }
      );
    }
    if (/429|RESOURCE_EXHAUSTED|quota|rate limit/i.test(message)) {
      return NextResponse.json(
        { error: "The AI API rate limit or quota has been reached. Check your Google AI Studio quota and try later." },
        { status: 429 }
      );
    }
    if (/401|403|API key|PERMISSION_DENIED|invalid.*key/i.test(message)) {
      return NextResponse.json(
        { error: "The API key was rejected. Check GEMINI_API_KEY in .env.local." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "Something went wrong while contacting the AI service. Check the terminal for details." },
      { status: 500 }
    );
  }
}
