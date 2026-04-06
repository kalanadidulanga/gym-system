import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Gym System",
  description: "Gym management and access control system",
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: '"Segoe UI", sans-serif',
          backgroundColor: "#f6f7f9",
          color: "#111827",
        }}
      >
        {children}
      </body>
    </html>
  );
}