"use client";

import { routes } from "@/config/routes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Signed-in avatar menu. Lives in its own file so guests never download the
 * menu library; the header loads it only once someone is signed in.
 */
export function AccountMenu({
  initials,
  name,
  email,
  adminLink,
  onSignOut,
}: {
  initials: string;
  name: string | null;
  email: string | null;
  adminLink: string | null;
  onSignOut: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        openOnHover
        delay={60}
        closeDelay={200}
        className="ss-nav-avatar clay-teal"
        aria-label="Account menu"
      >
        {initials}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="glass-strong w-56 border-[var(--glass-border)]"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            <p className="text-sm font-semibold text-[#0F172A]">
              {name || "Account"}
            </p>
            {email ? (
              <p className="truncate text-xs text-[#64748B]">{email}</p>
            ) : null}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {adminLink ? (
          <DropdownMenuItem
            className="cursor-pointer font-semibold text-[var(--brand-700)]"
            onClick={() => {
              window.location.href = adminLink;
            }}
          >
            Admin panel
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => {
            window.location.href = routes.account;
          }}
        >
          Account
        </DropdownMenuItem>
        <DropdownMenuItem onClick={onSignOut}>Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
