import type { Metadata } from "next";
import type { ReactNode } from "react";

import { MotionProvider } from "@/components/motion/motion-provider";
import { ThemeProvider } from "@/components/theme-provider";

import "@fontsource-variable/inter";

import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Byfolk", template: "%s · Byfolk" },
  description:
    "Brief a creator, agree on clear terms, review the work and pay, all in one shared workspace.",
  icons: { icon: "/brand/byfolk-icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // next-themes sets the theme class on <html> before hydration.
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <MotionProvider>{children}</MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
