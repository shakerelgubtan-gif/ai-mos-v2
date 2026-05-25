"use client";

import { MoreHorizontal, Calendar, MessageCircle, Eye } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { KanbanCard as KanbanCardType } from "@/lib/mock/kanban";

const agentToneClass: Record<KanbanCardType["agent"]["tone"], string> = {
  primary:   "bg-primary/10 text-primary",
  secondary: "bg-secondary/10 text-secondary",
  tertiary:  "bg-tertiary/10 text-tertiary",
  amber:     "bg-warning/10 text-warning",
  rose:      "bg-danger/10 text-danger",
  emerald:   "bg-success/10 text-success",
};

const channelDotClass: Record<NonNullable<KanbanCardType["channel"]>, string> = {
  Instagram: "bg-[#F472B6]",
  LinkedIn:  "bg-secondary",
  TikTok:    "bg-foreground",
  Email:     "bg-warning",
  Blog:      "bg-success",
};

const metricKeyMap: Record<string, string> = {
  Reach: "reach",
  "Open rate": "openRate",
  Views: "views",
};

const agentKeyMap: Record<string, string> = {
  "Brand Strategist": "agentBrandStrategist",
  "Marketing Expert": "agentMarketingExpert",
  Copywriter: "agentCopywriter",
  "Visual Designer": "agentVisualDesigner",
  "Video Creator": "agentVideoCreator",
  "Analyst & Growth": "agentAnalystGrowth",
};

const cardTitleKeyMap: Record<string, string> = {
  "Q1 hero narrative for product reveal": "cardQ1Hero",
  "Audience segmentation for Eid campaign": "cardAudience",
  "Brainstorm: short-form education series": "cardBrainstorm",
  "Caption set · feature drop": "cardCaption",
  "Hero visual — winter palette": "cardHeroVisual",
  "30s explainer with avatar": "cardExplainer",
  "3 captions awaiting approval": "cardAwaiting",
  "Carousel — 6 slides": "cardCarousel",
  "Story series · behind the scenes": "cardStory",
  "Newsletter — Jan recap": "cardNewsletter",
  "Reel · educational drop #4": "cardReel",
};

const cardDescKeyMap: Record<string, string> = {
  "Define the core message pillars across all channels.": "cardQ1HeroDesc",
  "Gene G-23 is over-performing — explore 6 angles.": "cardBrainstormDesc",
  "8 variants in 3 tones": "cardCaptionDesc",
  "HeyGen render in queue": "cardExplainerDesc",
  "Tone: warm, expert. Brand DNA · 96% match.": "cardAwaitingDesc",
};

const channelKeyMap: Record<string, string> = {
  Instagram: "channelInstagram",
  LinkedIn: "channelLinkedIn",
  TikTok: "channelTikTok",
  Email: "channelEmail",
  Blog: "channelBlog",
};

const dueKeyMap: Record<string, string> = {
  Mon: "mon",
  Wed: "wed",
};

export function KanbanCard({ card }: { card: KanbanCardType }) {
  const t = useTranslations("kanban");
  const AgentIcon = card.agent.icon;

  return (
    <article className="kanban-card flex flex-col gap-3 group">
      <div className="flex items-start justify-between gap-2">
        <div className={cn("flex items-center gap-1.5 rounded-pill px-2 py-1 text-[11px] font-medium", agentToneClass[card.agent.tone])}>
          <AgentIcon className="h-3 w-3" />
          <span className="truncate max-w-[140px]">{t(agentKeyMap[card.agent.name] || card.agent.name)}</span>
        </div>
        <button
          className="rounded-lg p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-surface-container hover:text-foreground group-hover:opacity-100"
          aria-label={t("moreAria")}
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      <h4 className="text-sm font-semibold leading-snug text-foreground text-pretty">
        {t(cardTitleKeyMap[card.title] || card.title)}
      </h4>

      {card.description && (
        <p className="text-xs leading-relaxed text-muted-foreground line-clamp-2">
          {t(cardDescKeyMap[card.description] || card.description)}
        </p>
      )}

      {/* In-progress: progress bar */}
      {card.progress !== undefined && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{t("generating")}</span>
            <span className="font-semibold text-foreground">{card.progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
            <div
              className="h-full rounded-full bg-gradient-to-r from-primary to-tertiary transition-all"
              style={{ width: `${card.progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Published: metric pill */}
      {card.metric && (
        <div className="flex items-center gap-2 rounded-xl bg-success/10 px-3 py-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-success/80">
            {card.metric ? t(metricKeyMap[card.metric.label] || card.metric.label) : null}
          </span>
          <span className="ms-auto text-sm font-semibold text-success">
            {card.metric?.value}
          </span>
        </div>
      )}

      {/* Footer meta */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          {card.channel && (
            <span className="flex items-center gap-1.5">
              <span className={cn("h-1.5 w-1.5 rounded-full", channelDotClass[card.channel])} />
              {t(channelKeyMap[card.channel] || card.channel)}
            </span>
          )}
          {card.due && (
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {t(dueKeyMap[card.due] || card.due)}
            </span>
          )}
          {card.approvals && (
            <span className="flex items-center gap-1">
              <MessageCircle className="h-3 w-3" />
              {card.approvals}
            </span>
          )}
        </div>
        <button
          className="rounded-lg p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-surface-container hover:text-foreground group-hover:opacity-100"
          aria-label={t("openAria")}
        >
          <Eye className="h-3.5 w-3.5" />
        </button>
      </div>
    </article>
  );
}
