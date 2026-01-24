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
  const [insight, setInsight] = useState<string>("");

  useEffect(() => {
    const stored = localStorage.getItem("analysisResult");
    if (!stored) return;

    const parsed = JSON.parse(stored);

    setAnalysis(parsed.analysis || []);
    setInsight(parsed.insight || "");
  }, []);

  // 🔮 highest probability topic
  const topPrediction = analysis.reduce<TopicAnalysis | null>(
    (max, curr) => (!max || curr.probability > max.probability ? curr : max),
    null
  );

  return (
    <div style={{ padding: 40, maxWidth: 900 }}>
      <h1>📊 Analysis Result</h1>

      {/* ================= Prediction ================= */}
      <section style={{ marginTop: 30 }}>
        <h2>🔮 Prediction</h2>

        {topPrediction ? (
          <>
            <p>
              <strong>Topic:</strong> {topPrediction.topic}
            </p>
            <p>
              <strong>Probability:</strong> {topPrediction.probability}%
            </p>
            <p>{topPrediction.prediction_text}</p>
          </>
        ) : (
          <p>N/A</p>
        )}
      </section>

      {/* ================= Top Topics ================= */}
      <section style={{ marginTop: 40 }}>
        <h2>📌 Top Topics</h2>

        {analysis.length === 0 ? (
          <p>N/A</p>
        ) : (
          <ul>
            {analysis.map((item) => (
              <li
                key={item.topic}
                style={{
                  fontWeight: item.probability >= 70 ? "bold" : "normal",
                }}
              >
                {item.topic} — {item.probability}%
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ================= Focus Topics ================= */}
      <section style={{ marginTop: 40 }}>
        <h2>🎯 Focus Topics</h2>

        {analysis.length === 0 ? (
          <p>N/A</p>
        ) : (
          <ul>
            {analysis.map((item) => (
              <li key={item.topic}>
                {item.topic} — asked {item.total_questions} questions
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ================= Repeated Question Types ================= */}
      <section style={{ marginTop: 40 }}>
        <h2>❓ Repeated Question Types</h2>

        {analysis.every((a) => a.questions.length === 0) ? (
          <p>N/A</p>
        ) : (
          analysis.map((item) =>
            item.questions.length > 0 ? (
              <div key={item.topic} style={{ marginBottom: 20 }}>
                <h4>{item.topic}</h4>
                <ul>
                  {item.questions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            ) : null
          )
        )}
      </section>

      {/* ================= Insight ================= */}
      {insight && (
        <section style={{ marginTop: 40 }}>
          <h3>💡 {insight}</h3>
        </section>
      )}

      <p style={{ marginTop: 50, fontSize: 12 }}>
        ℹ️ This analysis is based on uploaded papers. All questions were scanned
        to identify repetition patterns and probabilities.
      </p>
    </div>
  );
}
