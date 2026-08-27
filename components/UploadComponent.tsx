"use client";

import { FileText, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface UploadComponentProps {
  label: string;
  highlight: string;
  maxSizeMb?: number;
  onFileSelect?: (file: File | null) => void;
}

export default function UploadComponent({
  label,
  highlight,
  maxSizeMb = 10,
  onFileSelect,
}: UploadComponentProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | null) => {
    setSelectedFile(file);
    setFileName(file ? file.name : null);
    setPageCount(null);
    onFileSelect?.(file);
  };

  useEffect(() => {
    if (!selectedFile || selectedFile.type !== "application/pdf") return;

    let cancelled = false;
    void import("pdfjs-dist/legacy/build/pdf.mjs").then(async (pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const doc = await pdfjs.getDocument({
        data: await selectedFile.arrayBuffer(),
      }).promise;
      if (!cancelled) setPageCount(doc.numPages);
    });

    return () => {
      cancelled = true;
    };
  }, [selectedFile]);

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFile(e.dataTransfer.files?.[0] ?? null);
      }}
      className={`flex w-full cursor-pointer rounded-2xl border-2 border-dashed bg-white text-center transition-colors ${
        fileName
          ? "items-center gap-3 border-[#E2E2E2] p-3 hover:border-orange-300"
          : `flex-col items-center justify-center px-7 py-12 ${
              isDragging
                ? "border-orange-400 bg-orange-50"
                : "border-[#E2E2E2] hover:border-orange-300"
            }`
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />

      {fileName ? (
        // ---- Filled state: icon + filename/meta + remove button, all in one row ----
        <div className="flex min-w-0 flex-1 items-center gap-3 rounded-[10px] bg-[#F7F7F7] px-3 py-3 text-left">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] bg-[#FFE4E1] text-[#E34B46]">
            <div className="flex flex-col items-center leading-none">
              <FileText size={13} strokeWidth={2.5} />
              <span className="mt-0.5 text-[7px] font-bold">PDF</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-[#333]">{fileName}</p>
            <p className="mt-1 text-[11px] text-[#999]">
              {selectedFile
                ? `${Math.max(1, Math.round(selectedFile.size / (1024 * 1024)))}MB`
                : "PDF"}
              {pageCount ? `  •  ${pageCount} Pages` : "  •  Reading pages..."}
            </p>
          </div>
          <button
            type="button"
            aria-label={`Remove ${fileName}`}
            onClick={(event) => {
              event.stopPropagation();
              handleFile(null);
            }}
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#444] text-white transition-colors hover:bg-[#222]"
          >
            <X size={11} strokeWidth={2.5} />
          </button>
        </div>
      ) : (
        // ---- Empty state: icon, label with highlighted word, max size ----
        <>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F2F2F2]">
            <Upload size={21} className="text-[#5A5A5A]" />
          </div>
          <p className="text-[15px] font-medium text-[#1E1E1E]">
            {label} <span className="text-orange-500">{highlight}</span>
          </p>
          <p className="mt-1 max-w-[210px] truncate text-[12px] text-[#9A9A9A]">
            Max {maxSizeMb}MB
          </p>
        </>
      )}
    </div>
  );
}