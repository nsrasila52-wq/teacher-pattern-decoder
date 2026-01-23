"use client";

import { useEffect, useState } from "react";

type TopicAnalysis = {
  topic: string;
  appeared_in_papers: number;
  total_questions?: number;
  probability: number;
  questions?: string[];
};

export default function ResultPage() {
  const [analysis, setAnalysis] = useState<TopicAnalysis[] | null>(null);
  const [insight, setInsight] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("analysisResult");

    if (!stored) {
      // ❗ IMPORTANT: page still renders
      setAnalysis([]);
      setLoading(false);
      return;
    }

    try {
      const parsed = JSON.parse(stored);
      setAnalysis(parsed.analysis || []);
      setInsight(parsed.insight || "");
    } catch {
      setAnalysis([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ---------- STATES ---------- */

  if (loading) {
    return (
      <div style={container}>
        <h2>Analyzing question papers…</h2>
        <p>Please wait while patterns are identified.</p>
      </div>
    );
  }

  if (!analysis || analysis.length === 0) {
    return (
      <div style={container}>
        <div style={cardInfo}>
          <h2>📄 No analysis data found</h2>
          <p>
            Upload PDFs and click <strong>Analyze Paper</strong> to see results
            here.
          </p>
        </div>
      </div>
    );
  }

  /* ---------- DERIVED ---------- */

  const topPrediction = analysis.reduce((max, t) =>
    t.probability > max.probability ? t : max
  );

  /* ---------- UI ---------- */

  return (
    <div style={container}>
      <h1>📊 Analysis Result</h1>

      <div style={cardHighlight}>
        <h2>🔮 Prediction</h2>
        <p>
          <strong>{topPrediction.topic}</strong> has a high chance (~
          {Math.round(topPrediction.probability)}%) of appearing again.
        </p>
        <p style={note}>This is pattern-based, not a guarantee.</p>
      </div>

      <div style={card}>
        <h3>🔥 Teacher Favourite Topics</h3>
        <ul>
          {analysis.map((t) => (
            <li key={t.topic}>
              {t.topic} — {Math.round(t.probability)}%
            </li>
          ))}
        </ul>
      </div>

      {insight && (
        <div style={card}>
          <h3>💡 Key Insight</h3>
          <p>{insight}</p>
        </div>
      )}

      <p style={footer}>
        ℹ️ Results are trend-based using uploaded papers only.
      </p>
    </div>
  );
}

/* ---------- STYLES ---------- */

const container: React.CSSProperties = {
  padding: "32px",
  maxWidth: 900,
  margin: "0 auto",
};

const card: React.CSSProperties = {
  background: "#fff",
  border: "1px solid #eee",
  borderRadius: 12,
  padding: 20,
  marginTop: 20,
};

const cardHighlight: React.CSSProperties = {
  ...card,
  background: "#f6f9ff",
  border: "1px solid #dbe5ff",
};

const cardInfo: React.CSSProperties = {
  ...card,
  background: "#fafafa",
};

const note: React.CSSProperties = {
  fontSize: 12,
  color: "#555",
  marginTop: 6,
};

const footer: React.CSSProperties = {
  marginTop: 30,
  fontSize: 12,
  color: "#666",
};
