import type { Metadata } from "next";
import type { ReactNode } from "react";
import { PluggieProvider } from "./providers";

export const metadata: Metadata = { title: "starter-next" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>
          <PluggieProvider>{children}</PluggieProvider>
        </main>
      </body>
    </html>
  );
}
