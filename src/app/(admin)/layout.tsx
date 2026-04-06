import type { ReactNode } from "react";

import { Sidebar } from "@/components/ui/sidebar";
import { TopBar } from "@/components/ui/top-bar";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-white p-4 gap-4">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden gap-4 min-w-0">
        <TopBar />
        <main className="no-scrollbar flex-1 overflow-y-auto rounded-xl bg-surface-dim p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}