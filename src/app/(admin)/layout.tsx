import type { ReactNode } from "react";

import { Sidebar } from "@/components/ui/sidebar";

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "280px 1fr",
        minHeight: "100vh",
      }}
    >
      <Sidebar />
      <main style={{ padding: "32px" }}>{children}</main>
    </div>
  );
}