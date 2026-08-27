"use client";

import Image from "next/image";

import { CiMemoPad } from "react-icons/ci";
import { FaRegQuestionCircle } from "react-icons/fa";
import {
  IoArrowBackOutline,
  IoNotificationsOutline,
} from "react-icons/io5";
import { LuSparkles } from "react-icons/lu";
import { ChevronDown, Menu } from "lucide-react";

export default function Navbar() {
  return (
    <nav
      className="
        w-full
        h-[56px]
        bg-white
        rounded-[16px]
        px-6
        pr-2
        flex
        items-center
        justify-between
        shadow-[0_1px_6px_rgba(0,0,0,0.06)]
      "
    >
      {/* ================= LEFT ================= */}
      <div className="flex items-center gap-4">
        {/* Back */}
        <button
          className="
            w-8 h-8
            flex items-center justify-center
            rounded-full
            text-gray-700
            hover:bg-gray-100
            transition-colors
            shrink-0
          "
        >
          <IoArrowBackOutline size={20} />
        </button>

        {/* DESKTOP: Exams */}
        <div className="hidden md:flex items-center gap-2 text-gray-400">
          <CiMemoPad size={18} />

          <span className="text-[13px] font-medium">
            Exams
          </span>
        </div>

        {/* MOBILE: VedaAI */}
        <span
          className="
            md:hidden
            text-[13px]
            font-semibold
            text-[#303030]
          "
        >
          VedaAI
        </span>
      </div>

      {/* ================= DESKTOP RIGHT ================= */}
      <div className="hidden md:flex items-center h-full gap-5">
        {/* Help */}
        <button
          className="
            w-7 h-7
            flex items-center justify-center
            text-gray-700
            hover:bg-gray-100
            rounded-full
            transition-colors
          "
        >
          <FaRegQuestionCircle size={17} />
        </button>

        {/* Notifications */}
        <NotificationButton />

        {/* AI */}
        <button
          className="
            w-7 h-7
            flex items-center justify-center
            text-gray-700
            hover:bg-gray-100
            rounded-full
            transition-colors
          "
        >
          <LuSparkles size={19} />
        </button>

        {/* User */}
        <button
          className="
            h-10
            flex items-center gap-2
            pl-1 pr-2
            rounded-full
            hover:bg-gray-100
            transition-colors
          "
        >
          <Image
            src="/manju.png"
            alt="User"
            width={32}
            height={32}
            className="rounded-full object-cover"
          />

          <span className="text-[13px] font-medium text-gray-700">
            Manjunath Irukulla
          </span>

          <ChevronDown
            size={15}
            className="text-gray-500"
          />
        </button>
      </div>

      {/* ================= MOBILE RIGHT ================= */}
      <div className="flex md:hidden items-center gap-[10px]">
        {/* Notifications */}
        <NotificationButton />

        {/* Avatar */}
        <button
          className="
            w-7 h-7
            flex items-center justify-center
            rounded-full
          "
        >
          <Image
            src="/manju.png"
            alt="User"
            width={28}
            height={28}
            className="rounded-full object-cover"
          />
        </button>

        {/* Menu */}
        <button
          className="
            w-7 h-7
            flex items-center justify-center
            rounded-full
            text-gray-700
            hover:bg-gray-100
            transition-colors
          "
        >
          <Menu size={19} />
        </button>
      </div>
    </nav>
  );
}

/* ================= NOTIFICATION ================= */

function NotificationButton() {
  return (
    <button
      className="
        relative
        w-7 h-7
        flex items-center justify-center
        text-gray-700
        hover:bg-gray-100
        rounded-full
        transition-colors
      "
    >
      <IoNotificationsOutline size={20} />

      <span
        className="
          absolute
          top-[2px]
          right-[2px]
          w-[6px]
          h-[6px]
          rounded-full
          bg-red-500
          border border-white
        "
      />
    </button>
  );
}