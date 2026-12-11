import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import "./globals.css";

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col bg-[#FAFAFA] text-[#111111] selection:bg-blue-100 selection:text-blue-950">
        <ClerkProvider>
          <main className="flex-1 w-full max-w-[1280px] mx-auto flex flex-col">
            {children}
          </main>
          <Toaster position="bottom-right" theme="light" richColors />
        </ClerkProvider>
      </body>
    </html>
  );
}