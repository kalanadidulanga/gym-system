"use client";

import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Package,
  Fingerprint,
  Settings,
  HelpCircle,
  Dumbbell,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

type NavItem = {
  href: Route;
  label: string;
  icon: LucideIcon;
};

const menuItems: NavItem[] = [
  { href: "/dashboard" as Route, label: "Dashboard", icon: LayoutDashboard },
  { href: "/members/new" as Route, label: "Members", icon: Users },
  { href: "/packages" as Route, label: "Packages", icon: Package },
  { href: "/devices" as Route, label: "Devices", icon: Fingerprint },
];

const generalItems: NavItem[] = [
  { href: "/settings" as Route, label: "Settings", icon: Settings },
  { href: "/help" as Route, label: "Help", icon: HelpCircle },
];

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={`relative flex items-center justify-between px-6 py-2.5 text-[14px] transition-colors ${
        isActive
          ? "font-bold text-gray-900"
          : "font-medium text-gray-500 hover:text-gray-900"
      }`}
    >
      {isActive && (
        <span className="absolute left-0 top-1/2 h-7 w-1.5 -translate-y-1/2 rounded-r-md bg-primary-800" />
      )}
      <div className="flex items-center gap-3">
        <Icon
          size={18}
          strokeWidth={isActive ? 2.5 : 2}
          className={isActive ? "text-primary-800" : "text-gray-400"}
        />
        {item.label}
      </div>
      {/* Optional Badge */}
    </Link>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-[240px] flex-col rounded-xl bg-surface-dim pt-4 overflow-hidden">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-[10px] border-[2px] border-primary-800 text-primary-800">
          <Dumbbell size={16} strokeWidth={3} />
        </div>
        <div className="text-[18px] font-bold text-gray-900">Donezo</div>
      </div>

      {/* Menu section */}
      <div className="flex-1 overflow-y-auto mt-4">
        <div className="mb-2 px-6 text-[10px] font-bold tracking-wider text-gray-400 uppercase">
          MENU
        </div>
        <nav className="flex flex-col gap-0.5">
          {menuItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={pathname === item.href || pathname.startsWith(item.href + "/")}
            />
          ))}
        </nav>

        <div className="mb-2 mt-8 px-6 text-[10px] font-bold tracking-wider text-gray-400 uppercase">
          GENERAL
        </div>
        <nav className="flex flex-col gap-0.5">
          {generalItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={pathname === item.href}
            />
          ))}
        </nav>
      </div>

      {/* Bottom Download Section matching original screenshot optionally (dummy box) */}
      <div className="px-5 pb-6 pt-4">
        {/* Placeholder for the dark green download card in screenshot */}
      </div>
    </aside>
  );
}