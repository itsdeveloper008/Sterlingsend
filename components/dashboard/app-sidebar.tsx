"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileStack,
  FolderOpen,
  History,
  House,
  ListChecks,
  Settings,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { routes } from "@/config/routes";

const navItems = [
  { href: routes.overview, label: "Home", icon: House },
  { href: routes.invoices, label: "History", icon: History },
  { href: routes.clients, label: "Customers", icon: Users },
  { href: routes.savedServices, label: "Saved services", icon: ListChecks },
  { href: routes.files, label: "Saved files", icon: FolderOpen },
  { href: routes.tools, label: "PDF Tools", icon: FileStack },
  { href: routes.account, label: "Account", icon: Settings },
];

export function AppSidebar({ businessName }: { businessName: string }) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-[92px] hidden w-56 shrink-0 self-start rounded-2xl border border-border-subtle bg-background md:flex md:flex-col">
      <p className="truncate border-b border-border-subtle px-5 py-3.5 text-sm font-semibold text-foreground">
        {businessName}
      </p>
      <nav className="flex flex-1 flex-col gap-0.5 p-3" aria-label="Account">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn("ss-nav-item", active && "ss-nav-active")}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border-subtle p-4">
        <p className="text-xs leading-relaxed text-muted-foreground">
          Tools stay free for everyone. Log in to save invoice history and
          branding.
        </p>
      </div>
    </aside>
  );
}
