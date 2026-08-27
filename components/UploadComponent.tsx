"use client";

import { Upload, CheckCircle2 } from "lucide-react";
import { useRef, useState } from "react";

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
  const [fileName, setFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file: File | null) => {
    setFileName(file ? file.name : null);
    onFileSelect?.(file);
  };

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
      className={`
        flex w-full cursor-pointer flex-col items-center justify-center
        rounded-2xl border-2 border-dashed
        bg-white px-6 py-10
        text-center transition-colors
        ${isDragging ? "border-orange-400 bg-orange-50" : "border-[#E2E2E2] hover:border-orange-300"}
      `}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />

      <div
        className={`
          mb-3 flex h-10 w-10 items-center justify-center rounded-xl
          ${fileName ? "bg-green-50" : "bg-[#F2F2F2]"}
        `}
      >
        {fileName ? (
          <CheckCircle2 size={18} className="text-green-500" />
        ) : (
          <Upload size={18} className="text-[#5A5A5A]" />
        )}
      </div>

      <p className="text-[14px] font-medium text-[#1E1E1E]">
        {label} <span className="text-orange-500">{highlight}</span>
      </p>

      <p className="mt-1 max-w-[180px] truncate text-[11.5px] text-[#9A9A9A]">
        {fileName ?? `Max ${maxSizeMb}MB`}
      </p>
    </div>
  );
}