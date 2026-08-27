"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  School,
  FileText,
  Clipboard,
  Clock3,
  Settings,
  Sparkles,
  ChevronsRight,
  PanelLeft,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

const menuItems = [
  { title: "Home", icon: LayoutGrid, href: "/" },
  { title: "My Classroom", icon: School, href: "/classroom" },
  { title: "Assignments", icon: FileText, href: "/assignments" },
  { title: "Exams", icon: Clipboard, href: "/exams" },
  { title: "My Library", icon: Clock3, href: "/library" },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { state, toggleSidebar } = useSidebar();
  const collapsed = state === "collapsed";

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className="border-none bg-white shadow-[8px_0_28px_rgba(28,20,16,0.12)]"
    >
      {/* ================= HEADER ================= */}
      <SidebarHeader className={`${collapsed ? "px-0" : "px-4"} pt-5`}>
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          {/* Logo */}
          <div className="flex items-center">
            <Image
              src="/veda.jpg"
              alt="VedaAI"
              width={36}
              height={36}
              className="h-9 w-9 rounded-[10px] object-cover"
            />

            {!collapsed && (
              <span className="ml-2.5 text-[18px] font-bold tracking-[-0.4px] text-[#1E1E1E]">
                VedaAI
              </span>
            )}
          </div>

          {!collapsed && (
            <button
              onClick={toggleSidebar}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#9A9A9A] transition-colors hover:bg-[#F1F1F1] hover:text-[#333]"
            >
              <PanelLeft size={16} />
            </button>
          )}
        </div>

        {/* ================= AI TOOLKIT ================= */}
        <SidebarMenu className={collapsed ? "mt-5" : "mt-6"}>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/toolkit" />}
              tooltip="AI Teacher's Toolkit"
              className={`
                h-[48px]
                rounded-full
                border-4 border-[#FF7043]
                bg-[linear-gradient(180deg,#363636_0%,#222222_100%)]
                text-white
                shadow-[0_7px_16px_rgba(255,112,67,0.28)]
                hover:brightness-110
                hover:text-white
                ${collapsed ? "mx-auto w-[38px] justify-center p-0" : "w-full justify-center gap-1.5"}
              `}
            >
              <Sparkles size={22} strokeWidth={2.8} fill="currentColor" className="shrink-0 text-white" />
              {!collapsed && (
                <span className="text-[17px] font-medium tracking-[-0.4px]">
                  AI Teacher&apos;s Toolkit
                </span>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      {/* ================= MENU ================= */}
      <SidebarContent
        className={`mt-7 flex flex-col ${collapsed ? "px-0" : "px-3"}`}
      >
        <SidebarMenu className={collapsed ? "gap-4" : "gap-1"}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <SidebarMenuItem key={item.title}>
                <SidebarMenuButton
                  render={item.href ? <Link href={item.href} /> : undefined}
                  tooltip={item.title}
                  isActive={active}
                  className={`
                    h-[38px]
                    rounded-[10px]
                    text-[#8A8A8A]
                    transition-colors
                    hover:bg-[#F1F1F1]
                    hover:text-[#333]
                    ${active ? "bg-[#EFEFEF] font-medium text-[#1E1E1E]" : "font-normal"}
                    ${collapsed ? "mx-auto w-[38px] justify-center px-0" : "justify-start px-3"}
                  `}
                >
                  <Icon size={17} strokeWidth={1.8} className="shrink-0" />
                  {!collapsed && (
                    <span className="ml-2 text-[13px]">{item.title}</span>
                  )}
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>

        {/* ================= SETTINGS ================= */}
        <div className={`mt-auto ${collapsed ? "" : ""}`}>
          <SidebarMenu>
            <SidebarMenuItem>
                <SidebarMenuButton
                render={<Link href="/settings" />}
                tooltip="Settings"
                className={`
                  h-[38px]
                  rounded-[10px]
                  text-[#8A8A8A]
                  hover:bg-[#F1F1F1]
                  hover:text-[#333]
                  ${collapsed ? "mx-auto w-[38px] justify-center px-0" : "justify-start px-3"}
                `}
              >
                <Settings size={17} strokeWidth={1.8} />
                {!collapsed && (
                  <span className="ml-2 text-[13px]">Settings</span>
                )}
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </SidebarContent>

      {/* ================= SCHOOL ================= */}
      <SidebarFooter className={`${collapsed ? "px-0" : "px-3"} pb-4`}>
        <Link
          href="/school"
          className={`
            flex items-center
            rounded-[14px]
            bg-[#F5F5F5]
            ${collapsed ? "mx-auto h-[42px] w-[42px] justify-center" : "h-[58px] w-full px-2.5"}
          `}
        >
          <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/5">
            <Image
              src="/file.svg"
              alt="Delhi Public School"
              width={22}
              height={22}
              className="object-contain"
            />
          </div>

          {!collapsed && (
            <div className="ml-2.5 min-w-0">
              <p className="truncate text-[12.5px] font-semibold leading-tight text-[#2A2A2A]">
                Delhi Public School
              </p>
              <p className="truncate text-[11px] leading-tight text-[#9A9A9A]">
                Bokaro Steel City
              </p>
            </div>
          )}
        </Link>

        {/* Collapsed expand affordance */}
        {collapsed && (
          <button
            onClick={toggleSidebar}
            className="mt-3 flex h-7 w-full items-center justify-center text-[#9A9A9A] transition-colors hover:text-[#333]"
          >
            <ChevronsRight size={16} />
          </button>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}