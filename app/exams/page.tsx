"use client";

import { startTransition, useEffect, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowLeft, ChevronDown, FileText } from "lucide-react";

import UploadComponent from "@/components/UploadComponent";

type ExtractedQuestion = {
  number: string;
  text: string;
  marks: number | null;
  subparts: string[];
};

type ExtractionResult = {
  questions: ExtractedQuestion[];
};

const RESULT_STORAGE_KEY = "veda-extraction-result";
const ANSWER_FILE_DB = "veda-answer-files";

function saveAnswerFile(file: File) {
  return new Promise<void>((resolve, reject) => {
    const request = indexedDB.open(ANSWER_FILE_DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const transaction = request.result.transaction("files", "readwrite");
      transaction.objectStore("files").put(file, "latest");
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };
  });
}

function loadAnswerFile() {
  return new Promise<File | null>((resolve, reject) => {
    const request = indexedDB.open(ANSWER_FILE_DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const transaction = request.result.transaction("files", "readonly");
      const getRequest = transaction.objectStore("files").get("latest");
      getRequest.onsuccess = () => resolve((getRequest.result as File | undefined) ?? null);
      getRequest.onerror = () => reject(getRequest.error);
    };
  });
}

export default function Home() {
  const pathname = usePathname();
  const router = useRouter();
  const [questionPaper, setQuestionPaper] = useState<File | null>(null);
  const [answerSheet, setAnswerSheet] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [extractedQuestions, setExtractedQuestions] = useState<ExtractionResult | null>(null);
  const [extractedJson, setExtractedJson] = useState<string | null>(null);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState(0);
  const [answerPreviewUrl, setAnswerPreviewUrl] = useState<string | null>(null);
  const [answerFileName, setAnswerFileName] = useState<string | null>(null);
  const [answerFileType, setAnswerFileType] = useState("");

  useEffect(() => {
    if (pathname !== "/") return;

    const saved = sessionStorage.getItem(RESULT_STORAGE_KEY);
    if (!saved) return;

    try {
      const parsed = JSON.parse(saved) as {
        result: ExtractionResult;
        answerFileName: string;
        answerFileType: string;
      };
      startTransition(() => {
        setExtractedQuestions(parsed.result);
        setExtractedJson(JSON.stringify(parsed.result, null, 2));
        setAnswerFileName(parsed.answerFileName);
        setAnswerFileType(parsed.answerFileType);
        setProgress(100);
        setIsExtracting(true);
      });
      void loadAnswerFile().then((file) => {
        if (file) {
          setAnswerSheet(file);
          setAnswerPreviewUrl(URL.createObjectURL(file));
        }
      });
    } catch {
      sessionStorage.removeItem(RESULT_STORAGE_KEY);
    }
  }, [pathname]);

  const handleAnswerSheetSelect = (file: File | null) => {
    setAnswerSheet(file);
    setAnswerFileName(file?.name ?? null);
    setAnswerFileType(file?.type ?? "");
    setAnswerPreviewUrl((previousUrl) => {
      if (previousUrl) URL.revokeObjectURL(previousUrl);
      return file ? URL.createObjectURL(file) : null;
    });
  };

  const canStartMapping = questionPaper && answerSheet;

  const handleStartMapping = async () => {
    if (!questionPaper || !answerSheet) return;

    setIsExtracting(true);
    setProgress(10);
    setExtractedQuestions(null);
    setExtractedJson(null);
    setExtractionError(null);
    setSelectedQuestion(0);

    const formData = new FormData();
    formData.append("questionPaper", questionPaper);
    formData.append("answerSheet", answerSheet);
    setProgress(25);

    try {
      const response = await fetch("/api/extract-questions", {
        method: "POST",
        body: formData,
      });
      setProgress(75);
      const result = (await response.json()) as ExtractionResult & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(result.error ?? "Question extraction failed.");
      }

      setExtractedQuestions(result);
      setExtractedJson(JSON.stringify(result, null, 2));
      setProgress(100);

      await saveAnswerFile(answerSheet);
      sessionStorage.setItem(
        RESULT_STORAGE_KEY,
        JSON.stringify({
          result,
          answerFileName: answerSheet.name,
          answerFileType: answerSheet.type,
        }),
      );
      router.push("/");
    } catch (error) {
      setExtractionError(
        error instanceof Error ? error.message : "Question extraction failed.",
      );
      setProgress(0);
    }
  };

  if (isExtracting) {
    return (
      <main className={`relative flex min-h-[calc(100vh-100px)] w-full flex-col items-center rounded-[20px] bg-white p-8 shadow-[0_2px_12px_rgba(0,0,0,0.03)] ${extractedQuestions ? "justify-start overflow-auto" : "justify-center"}`}>
        {/* Back / Reset button */}
        {!extractedQuestions && <button
          onClick={() => {
            sessionStorage.removeItem(RESULT_STORAGE_KEY);
            setIsExtracting(false);
            setExtractionError(null);
            setExtractedQuestions(null);
            setExtractedJson(null);
          }}
          className="absolute left-6 top-6 flex items-center gap-2 rounded-lg px-3 py-1.5 text-[12px] font-medium text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-900"
        >
          <ArrowLeft size={16} />
          <span>Back to Upload</span>
        </button>}

        {!extractedQuestions && <div className="flex flex-col items-center justify-center text-center">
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
            {extractedQuestions ? "Questions extracted" : extractionError ? "Extraction failed" : "Extracting..."}
          </h2>
          <p className="mt-1 text-[13px] font-normal text-[#7E7E7E]">
            {extractionError ?? (extractedQuestions ? "Review the extracted questions and answer sheet" : "Reading your question paper")}
          </p>

          <div className="mt-6 w-full max-w-[420px]">
            <div className="h-2 overflow-hidden rounded-full bg-[#F0F0F0]">
              <div
                className="h-full rounded-full bg-[#FF5A2A] transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] text-[#999]">{progress}% processed</p>
          </div>
        </div>}

          {extractedQuestions && answerPreviewUrl && (
            <section className="mt-8 grid w-full max-w-[1100px] gap-4 text-left lg:grid-cols-[minmax(340px,0.9fr)_minmax(360px,1.1fr)]">
              <div className="min-h-[520px] overflow-hidden rounded-2xl border border-[#E8E8E8] bg-[#FAFAFA]">
                <div className="flex items-center justify-between border-b border-[#E8E8E8] bg-white px-5 py-4">
                    <p className="text-[13px] font-semibold text-[#292929]">Extracted questions</p>
                  <span className="rounded-full bg-[#EAF8E9] px-2.5 py-1 text-[10px] font-semibold text-[#3D9B4B]">Processed</span>
                </div>
                <div className="max-h-[460px] space-y-2 overflow-y-auto p-3">
                  {extractedQuestions.questions.map((question, index) => (
                    <button
                      key={`${question.number}-${index}`}
                      onClick={() => setSelectedQuestion(index)}
                      className={`w-full rounded-xl border p-3 text-left transition-colors ${selectedQuestion === index ? "border-[#FF7043] bg-[#FFF7F3]" : "border-[#E8E8E8] bg-white hover:border-[#FFC0A9]"}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${selectedQuestion === index ? "bg-[#FF7043] text-white" : "bg-[#F1F1F1] text-[#777]"}`}>
                          {question.number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[12px] font-medium leading-5 text-[#333]">{question.text}</span>
                          {question.subparts.length > 0 && (
                            <span className="mt-1 block text-[10px] text-[#999]">{question.subparts.length} subparts</span>
                          )}
                        </span>
                        <span className="shrink-0 rounded-full bg-[#F0F9EC] px-2 py-1 text-[10px] font-semibold text-[#4DAB56]">
                          {question.marks === null ? "-" : `${question.marks} marks`}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="min-h-[520px] overflow-hidden rounded-2xl border border-[#E8E8E8] bg-[#F0F0F0]">
                <div className="flex items-center justify-between border-b border-[#E8E8E8] bg-white px-5 py-4">
                  <div className="flex items-center gap-2">
                    <FileText size={15} className="text-[#FF7043]" />
                    <div>
                      <p className="text-[13px] font-semibold text-[#292929]">Answer sheet</p>
                      <p className="max-w-[220px] truncate text-[10px] text-[#999]">{answerFileName}</p>
                    </div>
                  </div>
                  <span className="rounded-md bg-[#F5F5F5] px-2 py-1 text-[10px] text-[#777]">Page 1</span>
                </div>
                <div className="flex min-h-[460px] items-start justify-center overflow-auto p-5">
                  {answerFileType === "application/pdf" ? (
                    <iframe src={answerPreviewUrl} title="Uploaded answer sheet" className="h-[600px] w-full rounded-lg bg-white shadow-sm" />
                  ) : answerFileType.startsWith("image/") ? (
                    <Image src={answerPreviewUrl} alt="Uploaded answer sheet" width={800} height={1000} unoptimized className="max-h-[600px] w-auto rounded-lg bg-white object-contain shadow-sm" />
                  ) : (
                    <div className="flex h-[300px] items-center justify-center text-[12px] text-[#777]">Preview unavailable for this file type.</div>
                  )}
                </div>
              </div>
            </section>
          )}

          {extractedJson && (
            <details className="mt-5 w-full max-w-[1100px] rounded-xl border border-[#E8E8E8] bg-white text-left">
              <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-[11px] font-semibold text-[#555]">
                View backend JSON response
                <ChevronDown size={14} className="text-[#999]" />
              </summary>
              <pre className="max-h-[260px] overflow-auto border-t border-[#E8E8E8] bg-[#1E1E1E] p-4 text-[11px] leading-5 text-[#F5F5F5]">{extractedJson}</pre>
            </details>
          )}

          {extractionError && (
            <button
              onClick={handleStartMapping}
              className="mt-5 rounded-full bg-[#292929] px-4 py-2 text-[11px] font-medium text-white hover:bg-[#1f1f1f]"
            >
              Try again
            </button>
          )}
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
                  onFileSelect={handleAnswerSheetSelect}
                />
              </div>
            </div>
          </div>
        </div>

        {/* ===================== START MAPPING ===================== */}

        <button
          disabled={!canStartMapping}
          onClick={handleStartMapping}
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