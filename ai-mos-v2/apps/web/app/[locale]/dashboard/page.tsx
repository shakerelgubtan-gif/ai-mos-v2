"use client";

import { useTranslations } from "next-intl";
import { AppShell } from "@/components/layout/app-shell";
import { PageHeader } from "@/components/layout/page-header";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { ProgressRing } from "@/components/vitals/progress-ring";
import { Sparkline } from "@/components/vitals/sparkline";
import { Heart, TrendingUp, Sparkles } from "lucide-react";

const engagementSeries = [42, 48, 45, 58, 62, 55, 70, 78, 74, 82, 88, 95];

export default function DashboardPage() {
  const t = useTranslations("dashboard");
  
  return (
    <AppShell>
      <div className="wide-canvas flex flex-col gap-7">
        <PageHeader />

        {/* Vital strip — health-app touch sitting above the productivity board */}
        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-3xl bg-surface p-5 shadow-soft-sm flex items-center gap-5">
            <ProgressRing value={86} size={104} stroke={10} tone="primary" />
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="metric-label text-xs">{t("brandHealth")}</span>
              <h3 className="font-display text-2xl font-semibold tracking-tight">
                {t("strong")}
              </h3>
              <p className="text-xs text-muted-foreground line-clamp-2">
                {t("brandHealthDescription")}
              </p>
            </div>
          </article>

          <article className="rounded-3xl bg-surface p-5 shadow-soft-sm flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Heart className="h-4 w-4 text-success" />
                {t("engagement")}
              </span>
              <span className="text-xs font-semibold text-success">+12.3%</span>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl font-semibold tracking-tight">
                7.4
              </span>
              <span className="text-base text-muted-foreground">%</span>
            </div>
            <Sparkline data={engagementSeries} tone="primary" height={48} className="-mx-1" />
          </article>

          <article className="rounded-3xl bg-surface p-5 shadow-soft-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <TrendingUp className="h-4 w-4 text-tertiary" />
                {t("activePipeline")}
              </span>
              <span className="chip bg-tertiary-container text-tertiary">{t("live")}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold tracking-tight">11</span>
              <span className="text-sm text-muted-foreground">{t("tasksAcrossStages")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 flex-1 rounded-full bg-tertiary/20" />
              <span className="h-2 flex-1 rounded-full bg-warning/20" />
              <span className="h-2 flex-1 rounded-full bg-secondary/20" />
              <span className="h-2 flex-1 rounded-full bg-success/20" />
            </div>
          </article>
        </section>

        {/* Section title */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-tertiary" />
            <h2 className="font-display text-lg font-semibold tracking-tight">
              {t("marketingPipeline")}
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("dragToMove")}
          </p>
        </div>

        {/* Kanban */}
        <KanbanBoard />

        <footer className="text-center text-xs text-muted-foreground pt-4 pb-8">
          {t("footer")}
        </footer>
      </div>
    </AppShell>
  );
}
