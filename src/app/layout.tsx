import type { Metadata } from "next";
import { Onest } from "next/font/google";
import { StaffSidebar } from "@/components/layout/StaffSidebar";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { AppProviders } from "@/components/providers/AppProviders";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import "./globals.css";

// Onest is the only typeface, as in the renter and host app.
const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"],
});

export const metadata: Metadata = {
  title: { default: "Support console", template: "%s · Support console" },
  description: "Support console for the car sharing team.",
  robots: { index: false, follow: false },
};

/** Every page is the console: sidebar and header. src/proxy.ts sends anyone without a staff login to /login. */
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={onest.variable} suppressHydrationWarning>
      <body className="min-h-dvh">
        <AppProviders>
          <SidebarProvider>
            <StaffSidebar />
            <SidebarInset className="min-w-0">
              <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
                <SidebarTrigger className="-ml-1" />
                <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
                <span className="text-sm font-medium text-muted-foreground">Support console</span>
                <div className="ml-auto">
                  <ThemeToggle />
                </div>
              </header>
              <div className="flex flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">{children}</div>
            </SidebarInset>
          </SidebarProvider>
        </AppProviders>
      </body>
    </html>
  );
}
