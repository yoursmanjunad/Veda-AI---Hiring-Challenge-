"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowLeft } from "lucide-react";

import UploadComponent from "@/components/UploadComponent";

export default function Home() {
  const [questionPaper, setQuestionPaper] = useState<File | null>(null);
  const [answerSheet, setAnswerSheet] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);

  const canStartMapping = questionPaper && answerSheet;

  if (isExtracting) {
    return (
      <main className="relative flex min-h-[calc(100vh-100px)] w-full flex-col items-center justify-center rounded-[20px] bg-white p-8 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        {/* Back / Reset button */}
        <button
          onClick={() => setIsExtracting(false)}
          className="absolute left-6 top-6 flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12px] font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowLeft size={16} />
          <span>Back to Upload</span>
        </button>

        <div className="flex flex-col items-center justify-center text-center">
          {/* Sparkles / Extracting graphic */}
          <div className="relative flex h-36 w-36 items-center justify-center">
            <svg
              width="140"
              height="140"
              viewBox="0 0 140 140"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="transition-transform duration-700 hover:scale-105"
            >
              <defs>
                <linearGradient id="starGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF7043" />
                  <stop offset="100%" stopColor="#FF3D00" />
                </linearGradient>
                <linearGradient id="starGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FF8A65" />
                  <stop offset="100%" stopColor="#F4511E" />
                </linearGradient>
                <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="2.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Main Top Right Star */}
              <path
                d="M 85 10 C 85 30, 105 50, 125 50 C 105 50, 85 70, 85 90 C 85 70, 65 50, 45 50 C 65 50, 85 30, 85 10 Z"
                fill="url(#starGrad1)"
                filter="url(#glow)"
                className="origin-[85px_50px] animate-pulse"
              />

              {/* Bottom Left Star */}
              <path
                d="M 52 58 C 52 70, 64 82, 76 82 C 64 82, 52 94, 52 106 C 52 94, 40 82, 28 82 C 40 82, 52 70, 52 58 Z"
                fill="url(#starGrad2)"
                className="origin-[52px_82px] animate-pulse"
                style={{ animationDelay: "300ms" }}
              />

              {/* Tiny Right Star */}
              <path
                d="M 116 72 C 116 76, 120 80, 124 80 C 120 80, 116 84, 116 88 C 116 84, 112 80, 108 80 C 112 80, 116 76, 116 72 Z"
                fill="#FFAB91"
              />

              {/* Pink Magenta Square Accent */}
              <rect
                x="32"
                y="46"
                width="11"
                height="11"
                rx="2"
                fill="#E91E63"
              />
            </svg>
          </div>

          <h2 className="mt-6 text-[22px] font-extrabold tracking-tight text-[#1E1E1E]">
            Extracting...
          </h2>
          <p className="mt-1 text-[13px] font-normal text-[#7E7E7E]">
            This may take a while
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full">
      {/* =========================================================
          MAIN EXAMS CONTENT
          Keep the existing page positioning/layout
      ========================================================= */}

      <div className="flex w-full flex-col items-center pt-[18px]">
        {/* ===================== HEADING ===================== */}

        <div className="text-center">
          <h1 className="text-[24px] font-semibold leading-[32px] tracking-[-0.6px] text-[#292929]">
            Upload{" "}
            <span
              className="
                rounded-[5px]
                bg-[#FFE8DF]
                px-[5px]
                py-[2px]
                text-[#FF5A2A]
              "
            >
              Question Paper & Answer Sheets
            </span>
          </h1>

          <p className="mt-[6px] text-[12px] font-normal text-[#333]">
            Upload both files to get started
          </p>
        </div>

        {/* ===================== ILLUSTRATION ===================== */}

        <div className="mt-[14px] flex h-[82px] w-[82px] items-center justify-center rounded-full bg-[#FFE5DC]">
          <div className="flex h-[64px] w-[64px] items-center justify-center overflow-hidden rounded-full border-[7px] border-[#FFC7B5] bg-white">
            <Image
              src="/file.svg"
              alt="Teacher"
              width={55}
              height={55}
              className="h-full w-full object-cover"
            />
          </div>
        </div>

        {/* =========================================================
            UPLOAD CARDS

            IMPORTANT:
            This is the only part we are making wider/better.
            Everything above and below remains in the same position.
        ========================================================= */}

        <div className="mt-[14px] flex w-full justify-center px-4">
          <div
            className="
              w-full
              max-w-[620px]
              rounded-[18px]
              bg-white
              p-[8px]
              shadow-[0_3px_16px_rgba(0,0,0,0.04)]
            "
          >
            <div className="grid w-full grid-cols-1 gap-[8px] sm:grid-cols-2">
              {/* ================= QUESTION PAPER ================= */}

              <div className="min-w-0 w-full">
                <UploadComponent
                  label="Upload"
                  highlight="Question Paper"
                  maxSizeMb={10}
                  onFileSelect={setQuestionPaper}
                />
              </div>

              {/* ================= ANSWER SHEET ================= */}

              <div className="min-w-0 w-full">
                <UploadComponent
                  label="Upload"
                  highlight="Answer Sheet"
                  maxSizeMb={10}
                  onFileSelect={setAnswerSheet}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ===================== START MAPPING ===================== */}

        <button
          disabled={!canStartMapping}
          onClick={() => setIsExtracting(true)}
          className={`
            mt-[22px]
            flex
            h-[34px]
            items-center
            justify-center
            gap-[7px]
            rounded-full
            bg-[#292929]
            text-white
            px-[15px]
            text-[10px]
            font-medium
            ${canStartMapping
              ? "opacity-100 cursor-pointer shadow-[0_2px_8px_rgba(0,0,0,0.25)] hover:bg-[#1f1f1f]"
              : "opacity-40 cursor-not-allowed shadow-none"
            }
          `}
        >
          <span>Start Mapping</span>

          <ArrowRight
            size={14}
            strokeWidth={1.8}
          />
        </button>

        {/* ===================== HELPER TEXT ===================== */}

        <p className="mt-[14px] text-center text-[9px] text-[#999]">
          Once both files are uploaded, you&apos;ll be able to map answers with
          questions
        </p>
      </div>
    </main>
  );
}