// pages/manage-knowledge.js
'use client';

import { useState } from 'react';

export default function ManageKnowledge() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('');

  const handleUpload = async () => {
    if (!file) return;
    setStatus("Uploading...");

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:8001/upload-pdf/", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    setStatus(data.status === "success" ? "Berhasil mengunggah!" : `Gagal: ${data.detail}`);
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-8 bg-gray-100">
      <h1 className="text-2xl font-bold mb-4">Atur Knowledge (Unggah PDF)</h1>

      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setFile(e.target.files[0])}
        className="mb-4"
      />

      <button
        onClick={handleUpload}
        className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Unggah
      </button>

      {status && <p className="mt-4">{status}</p>}
    </main>
  );
}
