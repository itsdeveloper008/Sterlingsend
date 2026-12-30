import { SiteHeader, SkipLink } from "@/components/shell";
import { SiteSearchBridge } from "@/components/shell/site-search-bridge";
import { AppSidebar } from "@/components/dashboard/app-sidebar";
import { MobileNav } from "@/components/dashboard/mobile-nav";

/**
 * Signed-in pages share the site's teal header (History is highlighted
 * there like Create invoice, PDF tools and Templates); the sidebar holds
 * the account sections.
 */
export function DashboardLayout({
  children,
  businessName,
}: {
  children: React.ReactNode;
  businessName: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#fafbfc]" data-dashboard-layout>
      <SkipLink />
      <SiteHeader />
      <SiteSearchBridge />
      <div className="mx-auto flex w-full max-w-[1200px] flex-1 gap-6 px-3 pt-6 md:px-3">
        <AppSidebar businessName={businessName} />
        <main
          id="main"
          className="min-w-0 flex-1 px-1 pb-24 md:px-2 md:pb-10"
        >
          {children}
        </main>
      </div>
      <div data-dashboard-mobile-nav>
        <MobileNav />
      </div>
    </div>
  );
}
