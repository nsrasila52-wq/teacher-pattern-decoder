import UploadPapers from "@/components/UploadPapers";

export default function Home() {
  return (
    <div style={{ padding: 32 }}>
      <h1>Teacher Pattern Decoder AI</h1>

      <p>
        Students upload previous year question papers, class tests, and
        assignments. The AI analyzes repeating topics, favourite question types,
        and predicts high-probability exam questions.
      </p>

      <p style={{ fontSize: 13, color: "#6b7280" }}>
        ⚠️ This is a probability-based prediction, not cheating.
      </p>

      <UploadPapers />
    </div>
  );
}
