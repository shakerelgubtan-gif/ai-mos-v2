"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Menu, Bell, Search } from "lucide-react";
import { Sidebar, useSidebar } from "@/components/layout/sidebar";

interface AppShellProps {
  children: ReactNode;
}

/**
 * AppShell — Sidebar + wide canvas. The replacement for CenteredShell on
 * productivity surfaces (dashboard, kanban, content review).
 */
export function AppShell({ children }: AppShellProps) {
  const { open, onClose, onToggle } = useSidebar();
  const t = useTranslations("common");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar open={open} onClose={onClose} />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar (visible <lg) */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-outline/60 bg-background/85 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button
            onClick={onToggle}
            aria-label={t("openMenu")}
            className="rounded-xl p-2 text-foreground transition-colors duration-200 hover:bg-surface-container"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <button className="rounded-xl p-2 text-muted-foreground transition-colors duration-200 hover:bg-surface-container">
              <Search className="h-5 w-5" />
            </button>
            <button className="rounded-xl p-2 text-muted-foreground transition-colors duration-200 hover:bg-surface-container">
              <Bell className="h-5 w-5" />
            </button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
