import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[calc(100vh-100px)] w-full items-center justify-center rounded-[20px] bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.05)] sm:p-8">
      <div className="flex max-w-[430px] flex-col items-center text-center">
        <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#FFE5DC] shadow-[0_8px_20px_rgba(255,112,67,0.14)]">
          <Image
            src="/veda.jpg"
            alt="VedaAI"
            width={58}
            height={58}
            className="h-[58px] w-[58px] rounded-[16px] object-cover"
          />
          <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[#FF7043] text-[11px] font-bold text-white shadow-sm">
            404
          </span>
        </div>

        <p className="mt-7 text-[11px] font-semibold uppercase tracking-[1.6px] text-[#FF5A2A]">
          VedaAI
        </p>
        <h1 className="mt-2 text-[28px] font-semibold tracking-[-0.8px] text-[#292929]">
          Page not found
        </h1>
        <p className="mt-2 max-w-[350px] text-[13px] leading-5 text-[#777]">
          The page you are looking for does not exist or may have been moved.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full bg-[#292929] px-5 py-2.5 text-[12px] font-medium text-white shadow-[0_4px_10px_rgba(0,0,0,0.18)] transition-colors hover:bg-[#1f1f1f]"
          >
            <ArrowLeft size={15} />
            Back to Home
          </Link>
          <Link
            href="/exams"
            className="flex items-center gap-2 rounded-full border border-[#E5E5E5] px-5 py-2.5 text-[12px] font-medium text-[#444] transition-colors hover:bg-[#F7F7F7]"
          >
            Open Exams
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </main>
  );
}
