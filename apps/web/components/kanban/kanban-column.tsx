"use client";

import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { KanbanCard } from "./kanban-card";
import type { KanbanColumn as KanbanColumnType } from "@/lib/mock/kanban";

const tagClass: Record<KanbanColumnType["status"], string> = {
  todo: "tag-todo",
  progress: "tag-progress",
  review: "tag-review",
  done: "tag-done",
};

const dotClass: Record<KanbanColumnType["status"], string> = {
  todo:     "bg-tertiary",
  progress: "bg-warning",
  review:   "bg-secondary",
  done:     "bg-success",
};

const titleKey: Record<KanbanColumnType["key"], string> = {
  ideas: "colIdeas",
  generating: "colGenerating",
  review: "colReview",
  published: "colPublished",
};

const hintKey: Record<KanbanColumnType["status"], string> = {
  todo: "hintTodo",
  progress: "hintInProgress",
  review: "hintInReview",
  done: "hintComplete",
};

export function KanbanColumn({ column }: { column: KanbanColumnType }) {
  const t = useTranslations("kanban");
  return (
    <section className="flex w-[320px] shrink-0 flex-col gap-3 rounded-3xl bg-surface-container/50 p-3 lg:w-auto lg:min-w-0 lg:flex-1">
      {/* Column header */}
      <header className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center gap-2.5">
          <span className={cn("h-2 w-2 rounded-full", dotClass[column.status])} />
          <h3 className="text-sm font-semibold text-foreground">{t(titleKey[column.key])}</h3>
          <span className="rounded-pill bg-surface-container px-2 py-0.5 text-xs font-semibold text-muted-foreground">
            {column.cards.length}
          </span>
        </div>
        <button
          aria-label={t("addTaskAria")}
          className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
        >
          <Plus className="h-4 w-4" />
        </button>
      </header>

      <span className={cn("ml-2 w-fit", tagClass[column.status])}>{t(hintKey[column.status])}</span>

      {/* Cards */}
      <div className="flex flex-col gap-3 px-1 pb-1">
        {column.cards.map((card) => (
          <KanbanCard key={card.id} card={card} />
        ))}

        <button className="flex items-center justify-center gap-1.5 rounded-2xl border border-dashed border-outline bg-transparent py-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-surface hover:text-primary">
          <Plus className="h-3.5 w-3.5" />
          {t("addTask")}
        </button>
      </div>
    </section>
  );
}
