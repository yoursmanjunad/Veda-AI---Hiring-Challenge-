import Link from "next/link";
import { ArrowLeft, LayoutGrid } from "lucide-react";

const pageNames: Record<string, string> = {
  assignments: "Assignments",
  classroom: "My Classroom",
  help: "Help & Support",
  library: "My Library",
  notifications: "Notifications",
  profile: "Profile",
  school: "School",
  settings: "Settings",
  toolkit: "AI Teacher's Toolkit",
};

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function PlaceholderPage({ params }: PageProps) {
  const { slug } = await params;
  const pageName = pageNames[slug] ?? slug.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

  return (
    <main className="flex min-h-[calc(100vh-100px)] w-full items-center justify-center rounded-[20px] bg-white p-8 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
      <div className="flex max-w-[440px] flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FFE5DC]">
          <LayoutGrid size={30} className="text-[#FF5A2A]" />
        </div>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[1.5px] text-[#FF5A2A]">VedaAI</p>
        <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.6px] text-[#292929]">{pageName}</h1>
        <p className="mt-2 text-[13px] leading-5 text-[#777]">Your {pageName.toLowerCase()} workspace is ready. More tools and activity will appear here.</p>
        <Link href="/" className="mt-6 flex items-center gap-2 rounded-full bg-[#292929] px-5 py-2.5 text-[12px] font-medium text-white transition-colors hover:bg-[#1f1f1f]">
          <ArrowLeft size={15} />
          Back to Home
        </Link>
      </div>
    </main>
  );
}
