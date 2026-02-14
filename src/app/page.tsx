"use client";

import { useState } from "react";

interface RawArticle {
  title: string;
  link: string;
  snippet: string;
  source: string;
  date: string;
  thumbnail: string;
}

interface StyledArticle {
  headline: string;
  body: string;
  category: string;
  originalTitle: string;
  source: string;
  date: string;
  link: string;
}

export default function Home() {
  const [serpApiKey, setSerpApiKey] = useState("");
  const [openaiApiKey, setOpenaiApiKey] = useState("");
  const [articles, setArticles] = useState<StyledArticle[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"idle" | "fetching" | "rewriting" | "done">(
    "idle"
  );
  const [error, setError] = useState("");
  const [keysSubmitted, setKeysSubmitted] = useState(false);

  const todayFormatted = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const fetchNews = async () => {
    if (!serpApiKey || !openaiApiKey) {
      setError("Both API keys are required.");
      return;
    }

    setError("");
    setLoading(true);
    setStep("fetching");

    try {
      // Step 1: Fetch news from SERP API
      const newsRes = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serpApiKey }),
      });

      if (!newsRes.ok) {
        const data = await newsRes.json();
        throw new Error(data.error || "Failed to fetch news");
      }

      const newsData = await newsRes.json();
      const rawArticles: RawArticle[] = newsData.articles;

      if (rawArticles.length === 0) {
        throw new Error("No AI news articles found");
      }

      // Step 2: Rewrite with OpenAI
      setStep("rewriting");
      const summarizeRes = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ openaiApiKey, articles: rawArticles }),
      });

      if (!summarizeRes.ok) {
        const data = await summarizeRes.json();
        throw new Error(data.error || "Failed to rewrite articles");
      }

      const summarizeData = await summarizeRes.json();
      setArticles(summarizeData.articles);
      setStep("done");
    } catch (err) {
      setError((err as Error).message);
      setStep("idle");
    } finally {
      setLoading(false);
    }
  };

  // API Key Entry Screen
  if (!keysSubmitted) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--parchment)",
          padding: "20px",
        }}
      >
        <div
          style={{
            maxWidth: 520,
            width: "100%",
            background: "var(--aged-white)",
            border: "2px solid var(--charcoal)",
            padding: "48px 40px",
            textAlign: "center",
          }}
        >
          {/* Decorative top rule */}
          <div
            style={{
              borderTop: "3px double var(--charcoal)",
              borderBottom: "1px solid var(--charcoal)",
              padding: "4px 0",
              marginBottom: 24,
            }}
          >
            <div
              style={{
                borderTop: "1px solid var(--charcoal)",
              }}
            />
          </div>

          <h1
            style={{
              fontFamily: "var(--font-fraktur), serif",
              fontSize: "2.5rem",
              color: "var(--charcoal-dark)",
              marginBottom: 4,
              lineHeight: 1.2,
            }}
          >
            The AI Chronicle
          </h1>

          <p
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "0.85rem",
              letterSpacing: "0.25em",
              textTransform: "uppercase",
              color: "var(--sepia)",
              marginBottom: 8,
            }}
          >
            Est. 2024 &mdash; All the News That Machines See Fit to Print
          </p>

          {/* Decorative bottom rule */}
          <div
            style={{
              borderTop: "1px solid var(--charcoal)",
              borderBottom: "3px double var(--charcoal)",
              padding: "4px 0",
              marginBottom: 32,
            }}
          >
            <div
              style={{
                borderBottom: "1px solid var(--charcoal)",
              }}
            />
          </div>

          <p
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontStyle: "italic",
              color: "var(--ink-light)",
              marginBottom: 28,
              fontSize: "0.95rem",
              lineHeight: 1.6,
            }}
          >
            Enter your credentials below to receive
            <br />
            the latest dispatches from the world of
            <br />
            Artificial Intelligence.
          </p>

          <div style={{ textAlign: "left", marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontFamily: "var(--font-playfair), serif",
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.15em",
                color: "var(--ink-light)",
                marginBottom: 6,
                fontWeight: 700,
              }}
            >
              SerpAPI Key
            </label>
            <input
              type="password"
              value={serpApiKey}
              onChange={(e) => setSerpApiKey(e.target.value)}
              placeholder="Enter your SerpAPI key..."
              style={{
                width: "100%",
                padding: "10px 14px",
                border: "1px solid var(--sepia-light)",
                background: "var(--parchment)",
                fontFamily: "var(--font-lora), Georgia, serif",
                fontSize: "0.9rem",
                color: "var(--ink)",
                outline: "none",
              }}
            />
          </div>

          <div style={{ textAlign: "left", marginBottom: 28 }}>
            <label
              style={{
                display: "block",
                fontFamily: "var(--font-playfair), serif",
                fontSize: "0.75rem",
                textTransform: "uppercase",
                letterSpacing: "0.15em",
                color: "var(--ink-light)",
                marginBottom: 6,
                fontWeight: 700,
              }}
            >
              OpenAI API Key
            </label>
            <input
              type="password"
              value={openaiApiKey}
              onChange={(e) => setOpenaiApiKey(e.target.value)}
              placeholder="Enter your OpenAI API key..."
              style={{
                width: "100%",
                padding: "10px 14px",
                border: "1px solid var(--sepia-light)",
                background: "var(--parchment)",
                fontFamily: "var(--font-lora), Georgia, serif",
                fontSize: "0.9rem",
                color: "var(--ink)",
                outline: "none",
              }}
            />
          </div>

          {error && (
            <p
              style={{
                color: "#8b0000",
                fontFamily: "var(--font-lora), Georgia, serif",
                fontStyle: "italic",
                fontSize: "0.85rem",
                marginBottom: 16,
              }}
            >
              {error}
            </p>
          )}

          <button
            onClick={() => {
              if (!serpApiKey || !openaiApiKey) {
                setError("Both API keys are required.");
                return;
              }
              setError("");
              setKeysSubmitted(true);
            }}
            style={{
              width: "100%",
              padding: "12px",
              background: "var(--charcoal-dark)",
              color: "var(--parchment)",
              border: "none",
              fontFamily: "var(--font-playfair), serif",
              fontSize: "0.85rem",
              textTransform: "uppercase",
              letterSpacing: "0.2em",
              cursor: "pointer",
              transition: "background 0.2s",
            }}
            onMouseOver={(e) =>
              (e.currentTarget.style.background = "var(--charcoal)")
            }
            onMouseOut={(e) =>
              (e.currentTarget.style.background = "var(--charcoal-dark)")
            }
          >
            Enter the Newsroom
          </button>

          <p
            style={{
              fontFamily: "var(--font-lora), Georgia, serif",
              fontSize: "0.7rem",
              color: "var(--sepia-light)",
              marginTop: 20,
              lineHeight: 1.5,
            }}
          >
            Your keys are used client-side only and are never stored.
          </p>
        </div>
      </div>
    );
  }

  // Main Newspaper View
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--parchment)",
        padding: "20px",
      }}
    >
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        {/* Newspaper Masthead */}
        <header style={{ textAlign: "center", marginBottom: 0 }}>
          {/* Top date line */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontFamily: "var(--font-playfair), serif",
              fontSize: "0.7rem",
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              color: "var(--ink-light)",
              padding: "8px 0",
            }}
          >
            <span>Vol. MCMXLII &middot; No. 7</span>
            <span>{todayFormatted}</span>
            <span>Price: Two Bits</span>
          </div>

          {/* Triple rule */}
          <div
            style={{
              borderTop: "3px solid var(--charcoal-dark)",
              borderBottom: "3px solid var(--charcoal-dark)",
              padding: "3px 0",
              marginBottom: 8,
            }}
          >
            <div style={{ borderTop: "1px solid var(--charcoal)" }} />
          </div>

          {/* Title */}
          <h1
            style={{
              fontFamily: "var(--font-fraktur), serif",
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              color: "var(--charcoal-dark)",
              margin: "8px 0",
              lineHeight: 1.1,
            }}
          >
            The AI Chronicle
          </h1>

          {/* Subtitle */}
          <p
            style={{
              fontFamily: "var(--font-playfair), serif",
              fontSize: "0.75rem",
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "var(--sepia)",
              margin: "0 0 8px 0",
            }}
          >
            Dispatches from the Frontier of Artificial Intelligence
          </p>

          {/* Bottom rule */}
          <div
            style={{
              borderTop: "1px solid var(--charcoal)",
              borderBottom: "3px double var(--charcoal)",
              padding: "3px 0",
              marginBottom: 0,
            }}
          >
            <div style={{ borderBottom: "1px solid var(--charcoal)" }} />
          </div>
        </header>

        {/* Fetch button or loading state */}
        {step !== "done" && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            {!loading ? (
              <>
                <p
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontStyle: "italic",
                    color: "var(--ink-light)",
                    marginBottom: 24,
                    fontSize: "1.05rem",
                  }}
                >
                  &ldquo;Press the lever to set the presses rolling&rdquo;
                </p>
                <button
                  onClick={fetchNews}
                  style={{
                    padding: "14px 48px",
                    background: "var(--charcoal-dark)",
                    color: "var(--parchment)",
                    border: "none",
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "0.9rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.25em",
                    cursor: "pointer",
                    transition: "background 0.2s",
                  }}
                  onMouseOver={(e) =>
                    (e.currentTarget.style.background = "var(--charcoal)")
                  }
                  onMouseOut={(e) =>
                    (e.currentTarget.style.background = "var(--charcoal-dark)")
                  }
                >
                  Fetch the Latest Edition
                </button>
                {error && (
                  <p
                    style={{
                      color: "#8b0000",
                      fontFamily: "var(--font-lora), Georgia, serif",
                      fontStyle: "italic",
                      fontSize: "0.85rem",
                      marginTop: 16,
                    }}
                  >
                    {error}
                  </p>
                )}
              </>
            ) : (
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-fraktur), serif",
                    fontSize: "1.5rem",
                    color: "var(--charcoal)",
                    marginBottom: 16,
                    animation: "pulse 1.5s ease-in-out infinite",
                  }}
                >
                  {step === "fetching"
                    ? "Receiving telegraphic dispatches..."
                    : "Typesetting the morning edition..."}
                </div>
                {/* Animated printing press */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    gap: 8,
                    marginTop: 20,
                  }}
                >
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      style={{
                        width: 8,
                        height: 32,
                        background: "var(--charcoal)",
                        animation: `press 1s ease-in-out ${i * 0.15}s infinite`,
                      }}
                    />
                  ))}
                </div>
                <style>{`
                  @keyframes press {
                    0%, 100% { transform: scaleY(1); opacity: 0.3; }
                    50% { transform: scaleY(2); opacity: 1; }
                  }
                  @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.5; }
                  }
                `}</style>
              </div>
            )}
          </div>
        )}

        {/* Articles */}
        {step === "done" && articles.length > 0 && (
          <div>
            {/* Lead story - full width */}
            {articles[0] && (
              <article
                style={{
                  padding: "24px 0",
                  borderBottom: "2px solid var(--charcoal)",
                }}
              >
                <div
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "0.65rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.2em",
                    color: "var(--sepia)",
                    marginBottom: 8,
                  }}
                >
                  {articles[0].category}
                </div>
                <h2
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "clamp(1.5rem, 4vw, 2.5rem)",
                    fontWeight: 900,
                    lineHeight: 1.15,
                    color: "var(--charcoal-dark)",
                    marginBottom: 12,
                  }}
                >
                  {articles[0].headline}
                </h2>
                <div
                  style={{
                    width: 60,
                    height: 2,
                    background: "var(--charcoal)",
                    marginBottom: 14,
                  }}
                />
                <p
                  style={{
                    fontFamily: "var(--font-lora), Georgia, serif",
                    fontSize: "1.05rem",
                    lineHeight: 1.8,
                    color: "var(--ink)",
                    maxWidth: 700,
                    columnCount: 2,
                    columnGap: "2rem",
                    columnRule: "1px solid var(--parchment-dark)",
                  }}
                >
                  {articles[0].body}
                </p>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: 12,
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "0.7rem",
                    color: "var(--sepia)",
                  }}
                >
                  <span
                    style={{
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                    }}
                  >
                    Source: {articles[0].source}
                  </span>
                  <a
                    href={articles[0].link}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      color: "var(--sepia)",
                      textDecoration: "underline",
                      textUnderlineOffset: "3px",
                    }}
                  >
                    Read Original Dispatch
                  </a>
                </div>
              </article>
            )}

            {/* Column layout for remaining articles */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: 0,
              }}
            >
              {articles.slice(1).map((article, i) => (
                <article
                  key={i}
                  style={{
                    padding: "20px",
                    borderRight:
                      i < articles.length - 2
                        ? "1px solid var(--parchment-dark)"
                        : "none",
                    borderBottom: "1px solid var(--parchment-dark)",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "0.6rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.2em",
                      color: "var(--sepia)",
                      marginBottom: 8,
                    }}
                  >
                    {article.category}
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      lineHeight: 1.3,
                      color: "var(--charcoal-dark)",
                      marginBottom: 10,
                    }}
                  >
                    {article.headline}
                  </h3>
                  <div
                    style={{
                      width: 30,
                      height: 1,
                      background: "var(--sepia-light)",
                      marginBottom: 10,
                    }}
                  />
                  <p
                    style={{
                      fontFamily: "var(--font-lora), Georgia, serif",
                      fontSize: "0.88rem",
                      lineHeight: 1.7,
                      color: "var(--ink-light)",
                      marginBottom: 12,
                    }}
                  >
                    {article.body}
                  </p>
                  <div
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "0.65rem",
                      color: "var(--sepia-light)",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        textTransform: "uppercase",
                        letterSpacing: "0.1em",
                      }}
                    >
                      {article.source}
                    </span>
                    <a
                      href={article.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "var(--sepia)",
                        textDecoration: "underline",
                        textUnderlineOffset: "2px",
                      }}
                    >
                      Full Story
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Footer */}
            <footer
              style={{
                borderTop: "3px double var(--charcoal)",
                padding: "16px 0",
                textAlign: "center",
                marginTop: 8,
              }}
            >
              <p
                style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "0.7rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.2em",
                  color: "var(--sepia)",
                }}
              >
                End of Today&apos;s Edition &mdash; The AI Chronicle &mdash;{" "}
                {todayFormatted}
              </p>

              <button
                onClick={() => {
                  setArticles([]);
                  setStep("idle");
                }}
                style={{
                  marginTop: 16,
                  padding: "10px 32px",
                  background: "transparent",
                  border: "1px solid var(--charcoal)",
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "0.75rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.15em",
                  color: "var(--charcoal)",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.background = "var(--charcoal-dark)";
                  e.currentTarget.style.color = "var(--parchment)";
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--charcoal)";
                }}
              >
                Fetch New Edition
              </button>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
}
