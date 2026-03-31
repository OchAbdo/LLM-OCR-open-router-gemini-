"use client";

import { useState } from "react";

export default function OCRPage() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 to-purple-600 p-6">
      <div className="bg-white w-full max-w-xl rounded-2xl shadow-xl p-6">
        <h1 className="text-2xl font-bold text-center mb-6">
          OCR avec OpenRouter
        </h1>

        {/* Upload zone */}
        <label className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-indigo-500 transition">
          <span className="text-gray-500">
            📁 Cliquez pour uploader une image
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </label>

        {/* Image preview */}
        {image && (
          <div className="mt-4">
            <img
              src={image}
              alt="preview"
              className="w-full max-h-64 object-contain rounded-xl shadow-md"
            />
          </div>
        )}

        {/* Loader */}
        {loading && (
          <div className="flex items-center justify-center mt-4">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-indigo-500"></div>
            <span className="ml-2 text-gray-600">Analyse en cours...</span>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="mt-4 bg-gray-100 p-4 rounded-xl max-h-52 overflow-y-auto">
            <pre className="whitespace-pre-wrap text-sm text-gray-800">
              {result}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
