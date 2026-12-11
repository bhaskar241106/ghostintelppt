import { NextRequest, NextResponse } from "next/server";
import { GHOST_INTEL_SYSTEM_PROMPT, answerOfflineQuestion } from "@/lib/offline-qa";

export async function GET() {
  return NextResponse.json({
    configured: Boolean(process.env.GROQ_API_KEY?.trim()),
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      messages?: Array<{ role: "user" | "assistant"; content: string }>;
      slideNumber?: string;
      slideTitle?: string;
    };

    const messages = body.messages ?? [];
    const lastUserMsg =
      [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

    if (!lastUserMsg.trim()) {
      return NextResponse.json({ error: "Question is required." }, { status: 400 });
    }

    const apiKey =
      process.env.GROQ_API_KEY?.trim() ||
      req.headers.get("x-groq-key")?.trim() ||
      "";

    if (!apiKey) {
      return NextResponse.json({
        reply: answerOfflineQuestion(lastUserMsg, body.slideNumber ?? "01"),
        provider: "offline-grounded-fallback",
      });
    }

    const slideContext = body.slideNumber
      ? `\n\nThe user is currently viewing Slide ${body.slideNumber}: ${body.slideTitle ?? ""}.`
      : "";

    const candidateModels = [
      "openai/gpt-oss-120b",
      "openai/gpt-oss-20b",
      "qwen/qwen3.8-27b",
      "llama-3.3-70b-versatile",
    ];

    let lastError = "Groq chat request failed";
    let lastStatus = 502;

    for (const model of candidateModels) {
      const groqRes = await fetch(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            temperature: 0.25,
            max_tokens: 650,
            messages: [
              {
                role: "system",
                content: `${GHOST_INTEL_SYSTEM_PROMPT}${slideContext}`,
              },
              ...messages.slice(-8),
            ],
          }),
        }
      );

      const data = (await groqRes.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        error?: { message?: string };
      };

      if (groqRes.ok && data.choices?.[0]?.message?.content) {
        return NextResponse.json({
          reply: data.choices[0].message.content,
          provider: `groq:${model}`,
        });
      }

      lastStatus = groqRes.status || 502;
      lastError = data.error?.message || `Groq API returned ${groqRes.status}`;
      // Retry next candidate only when model is unavailable/not found
      if (groqRes.status !== 404 && !lastError.toLowerCase().includes("does not exist")) {
        break;
      }
    }

    return NextResponse.json({ error: lastError }, { status: lastStatus });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Chat request failed" },
      { status: 500 }
    );
  }
}
