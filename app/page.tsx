"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { startTransition, useEffect, useState } from "react";

type AnswerBox = {
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

type ExtractedQuestion = {
  number: string;
  text: string;
  marks: number | null;
  subparts: string[];
  answer?: string;
  feedback?: string;
  answerBox?: AnswerBox | null;
};

type ExtractionResult = {
  questions: ExtractedQuestion[];
};

type SavedResult = {
  result: ExtractionResult;
  answerFileName: string;
  answerFileType: string;
};

const RESULT_STORAGE_KEY = "veda-extraction-result";
const ANSWER_FILE_DB = "veda-answer-files";

function loadAnswerFile() {
  return new Promise<File | null>((resolve, reject) => {
    const request = indexedDB.open(ANSWER_FILE_DB, 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const transaction = request.result.transaction("files", "readonly");
      const getRequest = transaction.objectStore("files").get("latest");
      getRequest.onsuccess = () => resolve((getRequest.result as File | undefined) ?? null);
      getRequest.onerror = () => reject(getRequest.error);
    };
  });
}

function normalizeAnswerBox(box?: AnswerBox | null) {
  if (!box) return null;

  const coordinates = [box.x, box.y, box.width, box.height];
  const scale = coordinates.every((coordinate) => coordinate >= 0 && coordinate <= 1)
    ? 100
    : 1;
  const [x, y, width, height] = coordinates.map((coordinate) => coordinate * scale);

  return {
    page: Math.max(1, Math.round(box.page || 1)),
    x: Math.max(0, Math.min(100, x)),
    y: Math.max(0, Math.min(100, y)),
    width: Math.max(0, Math.min(100 - x, width)),
    height: Math.max(0, Math.min(100 - y, height)),
  };
}

function normalizeSavedResult(value: SavedResult): SavedResult {
  return {
    ...value,
    result: {
      ...value.result,
      questions: value.result.questions.map((question) => ({
        ...question,
        answerBox: normalizeAnswerBox(question.answerBox),
      })),
    },
  };
}

function PdfPreview({ url, answerBox }: { url: string; answerBox?: AnswerBox | null }) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [pageSize, setPageSize] = useState({ width: 0, height: 0 });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    void import("pdfjs-dist/legacy/build/pdf.mjs").then(async (pdfjs) => {
      if (cancelled || !canvas) return;
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const document = await pdfjs.getDocument({ url }).promise;
      const page = await document.getPage(answerBox?.page ?? 1);
      const viewport = page.getViewport({ scale: 1.5 });
      const context = canvas.getContext("2d");
      if (!context || cancelled) return;
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      setPageSize({ width: viewport.width, height: viewport.height });
      await page.render({ canvas, canvasContext: context, viewport }).promise;
      if (!cancelled) setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [answerBox?.page, canvas, url]);

  return (
    <div className="relative w-full max-w-[800px] bg-white shadow-sm">
      <canvas ref={setCanvas} className="block h-auto w-full" />
      {isLoading && <p className="absolute inset-0 flex items-center justify-center text-[12px] text-[#777]">Loading answer sheet...</p>}
      {answerBox && pageSize.width > 0 && (
        <div
          className="pointer-events-none absolute border-2 border-[#48B95A] bg-[#A9E8A933]"
          style={{
            left: `${answerBox.x}%`,
            top: `${answerBox.y}%`,
            width: `${answerBox.width}%`,
            height: `${answerBox.height}%`,
          }}
        />
      )}
    </div>
  );
}

export default function Home() {
  const [savedResult, setSavedResult] = useState<SavedResult | null>(null);
  const [answerPreviewUrl, setAnswerPreviewUrl] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState(0);
  const [mobileView, setMobileView] = useState<"questions" | "answer">("questions");

  useEffect(() => {
    const saved = sessionStorage.getItem(RESULT_STORAGE_KEY);
    if (!saved) return;

    try {
      const parsed = normalizeSavedResult(JSON.parse(saved) as SavedResult);
      startTransition(() => setSavedResult(parsed));
      void loadAnswerFile().then((file) => {
        if (file) setAnswerPreviewUrl(URL.createObjectURL(file));
      });
    } catch {
      sessionStorage.removeItem(RESULT_STORAGE_KEY);
    }

    return () => {
      setAnswerPreviewUrl((url) => {
        if (url) URL.revokeObjectURL(url);
        return null;
      });
    };
  }, []);

  if (!savedResult) {
    return (
      <main className="flex min-h-[calc(100vh-100px)] w-full items-center justify-center rounded-[20px] bg-white p-8 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        <div className="flex max-w-[360px] flex-col items-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FFE5DC]">
            <Image src="/file.svg" alt="Upload files" width={52} height={52} />
          </div>
          <h1 className="mt-6 text-[24px] font-semibold tracking-[-0.6px] text-[#292929]">No results yet</h1>
          <p className="mt-2 text-[13px] text-[#777]">Upload a question paper and answer sheet to start matching.</p>
          <Link href="/exams" className="mt-6 flex h-10 items-center gap-2 rounded-full bg-[#292929] px-5 text-[12px] font-medium text-white shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition-colors hover:bg-[#1f1f1f]">
            Visit Uploads
            <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    );
  }

  const { result, answerFileName, answerFileType } = savedResult;

  return (
    <main className="min-h-[calc(100vh-100px)] w-full rounded-[20px] bg-white p-3 shadow-[0_2px_12px_rgba(0,0,0,0.03)] sm:p-8">
      <div className="mx-auto max-w-[1100px]">
        <div className="hidden flex-wrap items-end justify-between gap-4 md:flex">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1.5px] text-[#FF5A2A]">Matching complete</p>
            <h1 className="mt-1 text-[24px] font-semibold tracking-[-0.6px] text-[#292929]">Your results</h1>
            <p className="mt-1 text-[13px] text-[#777]">{result.questions.length} questions extracted from your paper.</p>
          </div>
          <Link href="/exams" className="flex items-center gap-2 rounded-full border border-[#E5E5E5] px-4 py-2 text-[11px] font-medium text-[#444] hover:bg-[#F7F7F7]">
            Upload new files
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mx-auto mb-3 flex h-9 w-full max-w-[360px] rounded-full bg-[#F0F0F0] p-0.5 md:hidden">
          <button
            type="button"
            onClick={() => setMobileView("questions")}
            className={`flex-1 rounded-full text-[11px] font-medium transition-colors ${mobileView === "questions" ? "bg-[#292929] text-white shadow-sm" : "text-[#555]"}`}
          >
            Questions
          </button>
          <button
            type="button"
            onClick={() => setMobileView("answer")}
            className={`flex-1 rounded-full text-[11px] font-medium transition-colors ${mobileView === "answer" ? "bg-[#292929] text-white shadow-sm" : "text-[#555]"}`}
          >
            Answer Sheet
          </button>
        </div>

        <section className="grid gap-4 md:mt-7 lg:grid-cols-[minmax(340px,0.9fr)_minmax(360px,1.1fr)]">
          <div className={`${mobileView === "questions" ? "block" : "hidden"} overflow-hidden rounded-2xl border border-[#E8E8E8] bg-[#F0F0F0] md:block`}>
            <div className="border-b border-[#E8E8E8] bg-white px-4 py-3 md:px-5 md:py-4">
              <p className="text-[13px] font-semibold text-[#292929]">Extracted questions</p>
            </div>
            <div className="max-h-[calc(100vh-170px)] space-y-2 overflow-y-auto p-2 md:max-h-[600px] md:p-3">
              {result.questions.map((question, index) => (
                <button
                  key={`${question.number}-${index}`}
                  type="button"
                  onClick={() => {
                    setSelectedQuestion(index);
                    setMobileView("answer");
                  }}
                    className={`w-full rounded-xl border bg-white p-3 text-left transition-colors ${selectedQuestion === index ? "border-[#FF7043]" : "border-[#E8E8E8] hover:border-[#FFC0A9]"}`}
                >
                  <div className="flex items-start gap-3">
                    <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${selectedQuestion === index ? "bg-[#FF7043] text-white" : "bg-[#FFF0EA] text-[#FF5A2A]"}`}>{question.number}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12px] font-medium leading-5 text-[#333]">{question.text}</p>
                      {question.subparts.length > 0 && <p className="mt-1 text-[10px] text-[#999]">{question.subparts.length} subparts</p>}
                    </div>
                    <span className="shrink-0 rounded-full bg-[#F0F9EC] px-2 py-1 text-[10px] font-semibold text-[#4DAB56]">{question.marks === null ? "-" : `${question.marks} marks`}</span>
                  </div>
                  {selectedQuestion === index && (
                    <div className="mt-3 rounded-xl bg-[#F5F5F5] p-3">
                      <p className="text-[11px] font-semibold text-[#333]">AI Feedback</p>
                      <p className="mt-1 text-[11px] leading-4 text-[#555]">{question.feedback ?? "Feedback not available for this saved result."}</p>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className={`${mobileView === "answer" ? "block" : "hidden"} overflow-hidden rounded-2xl border border-[#E8E8E8] bg-[#F0F0F0] md:block`}>
            <div className="flex items-center gap-2 border-b border-[#E8E8E8] bg-white px-4 py-3 md:px-5 md:py-4">
              <FileText size={15} className="text-[#FF7043]" />
              <div>
                <p className="text-[13px] font-semibold text-[#292929]">Answer sheet</p>
                <p className="max-w-[240px] truncate text-[10px] text-[#999]">{answerFileName}</p>
              </div>
            </div>
            <div className="flex min-h-[calc(100vh-130px)] max-h-[calc(100vh-130px)] items-start justify-center overflow-x-auto overflow-y-auto p-2 md:min-h-[500px] md:max-h-[calc(100vh-220px)] md:p-5">
              {answerPreviewUrl && answerFileType === "application/pdf" ? (
                <PdfPreview url={answerPreviewUrl} answerBox={result.questions[selectedQuestion]?.answerBox} />
              ) : answerPreviewUrl && answerFileType.startsWith("image/") ? (
                <div className="relative inline-block max-w-[800px]">
                  <Image src={answerPreviewUrl} alt="Uploaded answer sheet" width={800} height={1000} unoptimized className="block max-h-[600px] w-auto rounded-lg bg-white object-contain shadow-sm" />
                  {result.questions[selectedQuestion]?.answerBox && (
                    <div
                      className="pointer-events-none absolute border-2 border-[#48B95A] bg-[#A9E8A933]"
                      style={{
                        left: `${result.questions[selectedQuestion].answerBox?.x}%`,
                        top: `${result.questions[selectedQuestion].answerBox?.y}%`,
                        width: `${result.questions[selectedQuestion].answerBox?.width}%`,
                        height: `${result.questions[selectedQuestion].answerBox?.height}%`,
                      }}
                    />
                  )}
                </div>
              ) : (
                <p className="pt-20 text-[12px] text-[#777]">Preview unavailable for this file type.</p>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
