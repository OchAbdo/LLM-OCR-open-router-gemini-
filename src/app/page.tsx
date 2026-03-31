"use client";

import { useState } from "react";

export default function OCRPage() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const imageUrl = URL.createObjectURL(file);
    setImage(imageUrl);
    setLoading(true);
    setResult("");

    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve((reader.result as string).split(",")[1]);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const res = await fetch("/api/ocr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageBase64: base64, mimeType: file.type }),
    });

    const data = await res.json();
    setResult(data.text ?? data.error?.message ?? "Erreur inconnue");
    setLoading(false);
  }

  return (
    <div style={{ padding: "2rem", maxWidth: 600, margin: "0 auto" }}>
      <h1>OCR avec OpenRouter GEMINI</h1>
      <input type="file" accept="image/*" onChange={handleFile} />
      {image && (
        <div style={{ marginBottom: "1rem", textAlign: "center" }}>
          <img
            src={image}
            alt="preview"
            style={{
              maxWidth: "100%",
              borderRadius: "10px",
              boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
            }}
          />
        </div>
      )}
      {loading && <p>Analyse en cours...</p>}
      {result && (
        <pre
          style={{
            marginTop: "1rem",
            whiteSpace: "pre-wrap",
            padding: "1rem",
            borderRadius: 8,
          }}
        >
          {result}
        </pre>
      )}
    </div>
  );
}
