"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function UploadPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const router = useRouter();

  // ===============================
  // PDF UPLOAD
  // ===============================
  const handlePdfUpload = async () => {
    if (files.length === 0) {
      setStatus("⚠️ Please select at least one PDF file");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));

    try {
      setLoading(true);
      setStatus("⏳ Uploading & analyzing PDFs...");

      const res = await fetch("http://localhost:8000/upload", {
        method: "POST",
        body: formData,
      });

      const backendData = await res.json();

      // 🔑 IMPORTANT FIX — direct backend response save
      localStorage.setItem(
        "analysisResult",
        JSON.stringify(backendData)
      );

      router.push("/result");
    } catch (err) {
      setStatus("❌ Backend not reachable");
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // IMAGE UPLOAD (OCR)
  // ===============================
  const handleImageUpload = async () => {
    if (!imageFile) {
      setStatus("⚠️ Please select an image file");
      return;
    }

    const formData = new FormData();
    formData.append("file", imageFile);

    try {
      setLoading(true);
      setStatus("📷 Uploading & analyzing image...");

      const res = await fetch("http://localhost:8000/upload/image", {
        method: "POST",
        body: formData,
      });

      const backendData = await res.json();

      // 🔑 IMPORTANT FIX — direct backend response save
      localStorage.setItem(
        "analysisResult",
        JSON.stringify(backendData)
      );

      router.push("/result");
    } catch (err) {
      setStatus("❌ Backend not reachable");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 40, maxWidth: 900 }}>
      <h1>📤 Upload Question Papers</h1>

      <p>
        Upload previous year papers, class tests, assignments or scanned images.
        The AI analyzes teacher-specific question patterns.
      </p>

      <hr />

      <h2>📄 Upload PDFs</h2>
      <input
        type="file"
        accept=".pdf"
        multiple
        onChange={(e) => setFiles(Array.from(e.target.files || []))}
      />

      <br /><br />

      <button onClick={handlePdfUpload} disabled={loading}>
        {loading ? "Analyzing..." : "Analyze PDFs"}
      </button>

      <hr style={{ margin: "30px 0" }} />

      <h2>🖼️ Upload Image (Scanned Paper)</h2>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setImageFile(e.target.files?.[0] || null)}
      />

      <br /><br />

      <button onClick={handleImageUpload} disabled={loading}>
        {loading ? "Analyzing..." : "Analyze Image"}
      </button>

      <p style={{ marginTop: 20 }}>{status}</p>

      <p style={{ fontSize: 12, marginTop: 40 }}>
        ⚠️ This is a probability-based analysis, not cheating.
      </p>
    </div>
  );
}
