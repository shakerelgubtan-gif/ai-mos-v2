"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import {
  Home,
  LayoutDashboard,
  Megaphone,
  Files,
  Sparkles,
  PenLine,
  Image as ImageIcon,
  Video,
  TrendingUp,
  LineChart,
  Settings,
  Building2,
  Plus,
  X,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase/client";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

interface NavLink {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
  active?: boolean;
  badge?: string;
}

interface AgentLink {
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: "primary" | "secondary" | "tertiary" | "amber" | "rose" | "emerald";
  status?: "idle" | "running";
}

const toneClass: Record<AgentLink["tone"], string> = {
  primary:   "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  tertiary:  "bg-tertiary/10 text-tertiary",
  amber:     "bg-warning/10 text-warning",
  rose:      "bg-danger/10 text-danger",
  emerald:   "bg-success/10 text-success",
};

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ open, onClose }: SidebarProps) {
  const t = useTranslations("sidebar");
  const locale = useLocale();
  const [user, setUser] = useState<{ email?: string } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser({ email: data.user.email });
    });
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    window.location.href = `/${locale}/login`;
  };

  const mainLinks: NavLink[] = [
    { label: t("home"), icon: Home, href: `/${locale}/dashboard` },
    { label: t("dashboard"), icon: LayoutDashboard, active: true, href: `/${locale}/dashboard` },
    { label: t("newBrand"), icon: Plus, href: `/${locale}/onboarding` },
    { label: t("campaigns"), icon: Megaphone, badge: "4" },
    { label: t("content"), icon: Files, badge: "12" },
  ];

  const agents: AgentLink[] = [
    { name: t("brandStrategist"), icon: Sparkles, tone: "primary", status: "running" },
    { name: t("marketingExpert"), icon: TrendingUp, tone: "secondary" },
    { name: t("copywriter"), icon: PenLine, tone: "tertiary", status: "running" },
    { name: t("visualDesigner"), icon: ImageIcon, tone: "rose" },
    { name: t("videoCreator"), icon: Video, tone: "amber" },
    { name: t("analystGrowth"), icon: LineChart, tone: "emerald" },
  ];
  return (
    <>
      {/* Mobile overlay */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-foreground/20 backdrop-blur-sm transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0"
        )}
      />

      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-40 flex w-72 flex-col gap-6 border-e border-outline/60 bg-surface px-4 py-5",
          "transition-transform duration-300 ease-out",
          "lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-tertiary text-white shadow-soft-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base font-semibold tracking-tight">
                {t("brand")}
              </span>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                {t("tagline")}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-1.5 text-muted-foreground hover:bg-surface-container lg:hidden"
            aria-label={t("closeMenu")}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Workspace selector */}
        <button className="flex w-full items-center gap-3 rounded-2xl bg-surface-container px-3 py-2.5 text-start transition-colors hover:bg-surface-container-high">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 text-white text-xs font-semibold">
            HQ
          </div>
          <div className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className="truncate text-sm font-semibold">AI-MOS HQ</span>
            <span className="text-xs text-muted-foreground">{t("workspace")}</span>
          </div>
          <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
        </button>

        {/* Main nav */}
        <nav className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            {t("main")}
          </p>
          {mainLinks.map((link) => {
            const Icon = link.icon;
            return (
              <a
                key={link.label}
                href={link.href || "#"}
                className={cn("nav-item", link.active && "nav-item-active")}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="flex-1">{link.label}</span>
                {link.badge && (
                  <span className="rounded-pill bg-primary-container px-2 py-0.5 text-[10px] font-semibold text-primary">
                    {link.badge}
                  </span>
                )}
              </a>
            );
          })}
        </nav>

        {/* AI Agents */}
        <nav className="flex flex-col gap-1">
          <div className="flex items-center justify-between px-3 pb-1">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
              {t("aiAgents")}
            </p>
            <button
              className="rounded-lg p-0.5 text-muted-foreground hover:bg-surface-container hover:text-foreground"
              aria-label={t("addAgent")}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          {agents.map((agent) => {
            const Icon = agent.icon;
            return (
              <a key={agent.name} href="#" className="nav-item">
                <span
                  className={cn(
                    "relative flex h-7 w-7 items-center justify-center rounded-xl",
                    toneClass[agent.tone]
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {agent.status === "running" && (
                    <span className="absolute -end-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-surface">
                      <span className="absolute inset-0 animate-ping rounded-full bg-success/60" />
                    </span>
                  )}
                </span>
                <span className="flex-1 truncate">{agent.name}</span>
              </a>
            );
          })}
        </nav>

        {/* Footer / Settings */}
        <div className="mt-auto flex flex-col gap-1 border-t border-outline/60 pt-4">
          <div className="flex items-center justify-between px-3 pb-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
          <a href="#" className="nav-item">
            <Settings className="h-[18px] w-[18px]" />
            <span>{t("settings")}</span>
          </a>
          <div className="mt-2 flex items-center justify-between gap-2 rounded-2xl bg-surface-container px-3 py-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-secondary to-primary text-white text-xs font-semibold">
                {user?.email ? user.email[0].toUpperCase() : "?"}
              </div>
              <div className="flex min-w-0 flex-1 flex-col leading-tight">
                <span className="truncate text-sm font-semibold">
                  {user?.email || t("guest")}
                </span>
                <span className="truncate text-xs text-muted-foreground">
                  {user ? t("signedIn") : t("notSignedIn")}
                </span>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="rounded-xl p-1.5 text-muted-foreground hover:bg-surface hover:text-foreground"
              title={t("signOut")}
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

/** Hook providing controlled open/close for parent layout. */
export function useSidebar() {
  const [open, setOpen] = useState(false);
  return {
    open,
    onClose: () => setOpen(false),
    onOpen: () => setOpen(true),
    onToggle: () => setOpen((v) => !v),
  };
}
