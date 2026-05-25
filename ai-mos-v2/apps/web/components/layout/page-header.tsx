"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations, useLocale } from "next-intl";
import { Search, Bell, Plus, Filter, Sparkles, Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function PageHeader() {
  const t = useTranslations("dashboard");
  const locale = useLocale();
  const tabs = [
    t("activeCampaigns"),
    t("aiRecommendations"),
    t("timeline"),
  ] as const;
  const [active, setActive] = useState<string>(tabs[0]);

  return (
    <header className="flex flex-col gap-5">
      {/* Top row */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 via-pink-500 to-amber-400 text-white shadow-soft-md">
            <span className="font-display text-xl font-bold">HQ</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {t("workspace")}
            </span>
            <h1 className="font-display text-2xl md:text-3xl font-semibold tracking-tight">
              AI-MOS HQ
            </h1>
            <p className="text-sm text-muted-foreground">
              4 {t("agentsRunning")} ·
              <span className="ml-1 text-success font-medium">{t("healthy")}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-2 rounded-2xl bg-surface px-3 py-2 shadow-soft-xs w-72">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              placeholder={t("searchPlaceholder")}
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            <kbd className="rounded-md bg-surface-container px-1.5 text-[10px] text-muted-foreground">
              ⌘K
            </kbd>
          </div>
          <button className="rounded-2xl bg-surface p-2.5 text-muted-foreground shadow-soft-xs hover:text-foreground">
            <Bell className="h-4 w-4" />
          </button>
          <Link
            href={`/${locale}/onboarding`}
            className="hidden md:inline-flex items-center gap-1.5 rounded-2xl bg-surface px-4 py-2.5 text-sm font-semibold text-foreground shadow-soft-xs transition-all hover:shadow-soft-sm"
          >
            <Building2 className="h-4 w-4" />
            {t("newBrand")}
          </Link>
          <button className="hidden md:inline-flex items-center gap-1.5 rounded-2xl bg-foreground px-4 py-2.5 text-sm font-semibold text-background shadow-soft-md transition-all hover:shadow-soft-lg">
            <Sparkles className="h-4 w-4" />
            {t("generateCampaign")}
          </button>
          <Link
            href={`/${locale}/onboarding`}
            aria-label={t("newBrand")}
            className="md:hidden rounded-2xl bg-foreground p-2.5 text-background"
          >
            <Plus className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Tabs row */}
      <div className="flex items-center justify-between gap-3 border-b border-outline/60">
        <nav className="flex items-center gap-1 -mb-px">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActive(tab)}
              className={cn(
                "relative px-4 py-3 text-sm font-medium transition-colors",
                active === tab
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
              {active === tab && (
                <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-foreground" />
              )}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2 pb-2">
          <button className="inline-flex items-center gap-1.5 rounded-pill bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-soft-xs hover:text-foreground">
            <Filter className="h-3.5 w-3.5" />
            {t("filter")}
          </button>
        </div>
      </div>
    </header>
  );
}
