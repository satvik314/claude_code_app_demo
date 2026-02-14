import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { serpApiKey } = await req.json();

  if (!serpApiKey) {
    return NextResponse.json(
      { error: "SERP API key is required" },
      { status: 400 }
    );
  }

  try {
    const query = "artificial intelligence AI news";
    const url = `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&tbm=nws&num=10&api_key=${serpApiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      const text = await response.text();
      return NextResponse.json(
        { error: `SERP API error: ${text}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const articles = (data.news_results || []).map(
      (item: {
        title?: string;
        link?: string;
        snippet?: string;
        source?: string;
        date?: string;
        thumbnail?: string;
      }) => ({
        title: item.title || "",
        link: item.link || "",
        snippet: item.snippet || "",
        source: item.source || "",
        date: item.date || "",
        thumbnail: item.thumbnail || "",
      })
    );

    return NextResponse.json({ articles });
  } catch (error) {
    return NextResponse.json(
      { error: `Failed to fetch news: ${(error as Error).message}` },
      { status: 500 }
    );
  }
}
