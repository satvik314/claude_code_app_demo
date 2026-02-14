import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const { openaiApiKey, articles } = await req.json();

  if (!openaiApiKey) {
    return NextResponse.json(
      { error: "OpenAI API key is required" },
      { status: 400 }
    );
  }

  if (!articles || articles.length === 0) {
    return NextResponse.json(
      { error: "No articles provided" },
      { status: 400 }
    );
  }

  try {
    const openai = new OpenAI({ apiKey: openaiApiKey });

    const articleText = articles
      .map(
        (a: { title: string; snippet: string; source: string }, i: number) =>
          `Article ${i + 1}: "${a.title}" (${a.source})\n${a.snippet}`
      )
      .join("\n\n");

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are a seasoned newspaper editor from the 1920s. Rewrite the following AI news articles in a dramatic, old-timey newspaper style. For each article, provide:
- A sensational headline in classic newspaper style (ALL CAPS)
- A 2-3 sentence rewrite of the snippet in dramatic vintage newspaper prose
- A short "column category" label (e.g., "SCIENCE & INDUSTRY", "THE MECHANICAL MIND", "TELEGRAPHIC DISPATCHES")

Return valid JSON array with objects having: headline, body, category, originalTitle, source, date, link. Only return the JSON, no other text.`,
        },
        {
          role: "user",
          content: articleText,
        },
      ],
      temperature: 0.8,
    });

    const content = completion.choices[0]?.message?.content || "[]";
    // Extract JSON from the response (handle markdown code blocks)
    const jsonMatch = content.match(/\[[\s\S]*\]/);
    const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

    return NextResponse.json({ articles: parsed });
  } catch (error) {
    return NextResponse.json(
      { error: `OpenAI error: ${(error as Error).message}` },
      { status: 500 }
    );
  }
}
