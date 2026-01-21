"use client";

import { useState } from "react";

export default function UploadPapers() {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <div style={{ marginTop: 24 }}>
      <input
        type="file"
        multiple
        accept=".pdf"
        onChange={(e) =>
          setFiles(e.target.files ? Array.from(e.target.files) : [])
        }
      />

      <p style={{ fontSize: 13, marginTop: 8 }}>
        {files.length} file(s) selected
      </p>
    </div>
  );
}
