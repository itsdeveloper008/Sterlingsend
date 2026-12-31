"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderOpen, House, ListChecks, Settings, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { routes } from "@/config/routes";

// History and PDF tools stay reachable from the header menu on mobile.
const items = [
  { href: routes.overview, label: "Home", icon: House },
  { href: routes.clients, label: "Customers", icon: Users },
  { href: routes.savedServices, label: "Services", icon: ListChecks },
  { href: routes.files, label: "Files", icon: FolderOpen },
  { href: routes.account, label: "Account", icon: Settings },
];

export function MobileNav() {
  const pathname = usePathname();

  if (pathname === routes.invoices || pathname.startsWith(`${routes.invoices}/`)) {
    return null;
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-background/95 backdrop-blur-md md:hidden"
      aria-label="Account"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex min-h-11 flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              {active ? (
                <span
                  className="absolute inset-x-3 top-0 h-0.5 rounded-sm bg-primary"
                  aria-hidden
                />
              ) : null}
              <Icon className="h-5 w-5" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
