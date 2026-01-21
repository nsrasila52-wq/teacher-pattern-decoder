"use client";

import { useEffect, useState } from "react";

type TopicAnalysis = {
  topic: string;
  appeared_in_papers: number;
  total_questions: number;
  probability: number;
  prediction_level: string;
  prediction_text: string;
  questions: string[];
};

export default function ResultPage() {
  const [analysis, setAnalysis] = useState<TopicAnalysis[]>([]);
  const [insight, setInsight] = useState("");
  const [expandedTopic, setExpandedTopic] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /* ================= SAFE LOAD ================= */
  useEffect(() => {
    try {
      const stored = localStorage.getItem("analysisResult");

      if (!stored) {
        setError(
          "No analysis data found. Please upload question papers and run analysis first."
        );
        setLoading(false);
        return;
      }

      const parsed = JSON.parse(stored);

      if (!parsed.analysis || !Array.isArray(parsed.analysis)) {
        setError(
          "Analysis data looks incomplete. Please re-run the analysis."
        );
        setLoading(false);
        return;
      }

      setAnalysis(parsed.analysis);
      setInsight(parsed.insight || "");
    } catch (err) {
      setError(
        "Something went wrong while loading results. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  /* ================= DERIVED VALUES ================= */
  const topPrediction = analysis.reduce<TopicAnalysis | null>(
    (max, curr) =>
      !max || curr.probability > max.probability ? curr : max,
    null
  );

  const totalPapers =
    analysis.reduce(
      (max, t) => Math.max(max, t.appeared_in_papers),
      0
    ) || 0;

  const totalQuestions = analysis.reduce(
    (sum, t) => sum + (t.total_questions || 0),
    0
  );

  const roundProb = (p: number) => Math.round(p);
  const shortPattern = (q: string) =>
    q.split(" ").slice(0, 7).join(" ") + "...";

  /* ================= LOADING STATE ================= */
  if (loading) {
    return (
      <div style={container}>
        <h2>Analyzing question papers...</h2>
        <p>Extracting topics and identifying patterns.</p>
      </div>
    );
  }

  /* ================= ERROR / EMPTY STATE ================= */
  if (error) {
    return (
      <div style={container}>
        <div style={cardError}>
          <h2>⚠ Unable to show results</h2>
          <p style={{ lineHeight: 1.6 }}>{error}</p>
          <p style={{ fontSize: 13, color: "#555", marginTop: 10 }}>
            Tip: Go back, upload papers again, and re-run the analysis.
          </p>
        </div>
      </div>
    );
  }

  if (analysis.length === 0) {
    return (
      <div style={container}>
        <div style={cardInfo}>
          <h2>No patterns detected yet</h2>
          <p>
            The uploaded papers did not contain enough repeated structure to
            generate predictions.
          </p>
          <p style={{ fontSize: 13, color: "#555" }}>
            Try uploading more papers for stronger insights.
          </p>
        </div>
      </div>
    );
  }

  /* ================= MAIN UI ================= */
  return (
    <div style={container}>
      <h1 style={{ marginBottom: 20 }}>📊 Analysis Result</h1>

      {/* 🔮 Prediction */}
      {topPrediction && (
        <div style={cardHighlight}>
          <h2>🔮 Prediction</h2>
          <p style={predictionText}>
            {totalPapers === 1 ? (
              <>
                Based on analysis of a single past paper,{" "}
                <strong>{topPrediction.topic}</strong> shows a strong likelihood
                of appearing again.
              </>
            ) : (
              <>
                Based on analysis of {totalPapers} papers,{" "}
                <strong>{topPrediction.topic}</strong> shows a high likelihood (~
                {roundProb(topPrediction.probability)}%).
              </>
            )}
          </p>
          <p style={subNote}>
            This is a probability trend, not an exact question prediction.
          </p>
        </div>
      )}

      {/* 🧠 How it works */}
      <div style={cardInfo}>
        <h3>🧠 How this analysis works</h3>
        <ul style={list}>
          <li>Only uploaded papers are analyzed</li>
          <li>Topics & repetition frequency are identified</li>
          <li>Probabilities are trend-based, not guarantees</li>
        </ul>
      </div>

      {/* 📊 Coverage */}
      <div style={card}>
        <h3>📊 Analysis Coverage</h3>
        <ul style={list}>
          <li>Topics analyzed: {analysis.length}</li>
          <li>Total questions scanned: {totalQuestions}</li>
          <li>Papers coverage: {totalPapers}</li>
        </ul>
      </div>

      {/* 🔥 Top Topics */}
      <div style={card}>
        <h3>🔥 Top Topics (Teacher Favourites)</h3>
        <ul style={list}>
          {analysis.map((t) => (
            <li key={t.topic}>
              {t.topic} — {t.appeared_in_papers}/{totalPapers} papers (~
              {roundProb(t.probability)}%)
            </li>
          ))}
        </ul>
      </div>

      {/* 🔁 Question Patterns */}
      <div style={cardMuted}>
        <h3>🔁 Repeated Question Patterns</h3>
        {analysis.map(
          (t) =>
            t.questions?.length > 0 && (
              <div key={t.topic} style={{ marginBottom: 18 }}>
                <strong>{t.topic}</strong>
                <ul style={listCompact}>
                  {(expandedTopic === t.topic
                    ? t.questions
                    : t.questions.slice(0, 4)
                  ).map((q, i) => (
                    <li key={i}>{shortPattern(q)}</li>
                  ))}
                </ul>

                {t.questions.length > 4 && (
                  <button
                    onClick={() =>
                      setExpandedTopic(
                        expandedTopic === t.topic ? null : t.topic
                      )
                    }
                    style={linkBtn}
                  >
                    {expandedTopic === t.topic
                      ? "Hide patterns"
                      : "View all patterns"}
                  </button>
                )}
              </div>
            )
        )}
      </div>

      {/* 💡 Insight */}
      {insight && (
        <div style={card}>
          <h3>💡 Key Insight</h3>
          <p style={{ lineHeight: 1.6 }}>{insight}</p>
        </div>
      )}

      <p style={footer}>
        ℹ️ Predictions are based on observed patterns and do not guarantee exact
        questions.
      </p>
    </div>
  );
}

/* ================= STYLES ================= */

const container: React.CSSProperties = {
  padding: "clamp(16px, 4vw, 40px)",
  maxWidth: 900,
  margin: "0 auto",
};

const card: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #eee",
  borderRadius: 14,
  padding: "clamp(16px, 4vw, 24px)",
  marginBottom: 22,
};

const cardHighlight: React.CSSProperties = {
  ...card,
  background: "#f6f9ff",
  border: "1px solid #dbe5ff",
};

const cardMuted: React.CSSProperties = {
  ...card,
  background: "#fafafa",
};

const cardInfo: React.CSSProperties = {
  ...card,
  background: "#f9fafb",
};

const cardError: React.CSSProperties = {
  ...card,
  background: "#fff1f2",
  border: "1px solid #fecaca",
};

const list: React.CSSProperties = {
  paddingLeft: 18,
  lineHeight: 1.7,
};

const listCompact: React.CSSProperties = {
  paddingLeft: 18,
  lineHeight: 1.6,
  marginTop: 6,
};

const predictionText: React.CSSProperties = {
  fontSize: "clamp(14px, 3.5vw, 16px)",
  lineHeight: 1.7,
};

const subNote: React.CSSProperties = {
  fontSize: 12,
  color: "#555",
  marginTop: 6,
};

const linkBtn: React.CSSProperties = {
  marginTop: 6,
  background: "none",
  border: "none",
  padding: "6px 0",
  color: "#2563eb",
  cursor: "pointer",
  fontSize: 13,
};

const footer: React.CSSProperties = {
  fontSize: 12,
  color: "#666",
  marginTop: 30,
  lineHeight: 1.6,
};
