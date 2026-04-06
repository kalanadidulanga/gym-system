"use client";

import { Bell, Search } from "lucide-react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/members/new": "Members",
  "/packages": "Packages",
  "/devices": "Devices",
  "/settings": "Settings",
  "/help": "Help",
};

export function TopBar() {
  const pathname = usePathname();
  const title =
    Object.entries(pageTitles).find(([path]) =>
      pathname === path || pathname.startsWith(path + "/")
    )?.[1] ?? "Dashboard";

  return (
    <header className="flex h-20 shrink-0 items-center justify-between rounded-xl bg-surface-dim px-6">
      <div className="flex w-full items-center justify-between">
        {/* Search */}
        <div className="flex h-11 w-80 items-center gap-3 rounded-full bg-white px-4 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)]">
          <Search size={18} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search task"
            className="flex-1 border-0 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400"
          />
          <div className="flex h-6 w-6 items-center justify-center rounded border border-gray-200 bg-gray-50 text-[10px] font-semibold text-gray-400">
            ⌘F
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-500 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] transition hover:text-gray-900"
          >
            <Bell size={18} />
          </button>
          
          {/* User Profile Pill */}
          <div className="flex h-11 cursor-pointer items-center gap-3 rounded-full bg-white pl-1.5 pr-4 shadow-[0_2px_12px_-4px_rgba(0,0,0,0.04)] hover:bg-gray-50">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-100 text-sm font-medium text-orange-700">
              AD
            </div>
            <div className="flex flex-col justify-center">
              <div className="text-[13px] font-bold leading-none text-gray-900">Admin User</div>
              <div className="text-[11px] leading-tight text-gray-500 mt-0.5">admin@gym.local</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
