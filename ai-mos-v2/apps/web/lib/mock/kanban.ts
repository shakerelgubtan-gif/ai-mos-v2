import type { LucideIcon } from "lucide-react";
import {
  Sparkles,
  PenLine,
  Image as ImageIcon,
  Video,
  TrendingUp,
  LineChart,
  Megaphone,
} from "lucide-react";

export type ColumnKey = "ideas" | "generating" | "review" | "published";

export interface KanbanCard {
  id: string;
  title: string;
  description?: string;
  agent: {
    name: string;
    icon: LucideIcon;
    tone: "primary" | "secondary" | "tertiary" | "amber" | "rose" | "emerald";
  };
  channel?: "Instagram" | "LinkedIn" | "TikTok" | "Email" | "Blog";
  due?: string;
  progress?: number; // 0..100, only for "generating"
  approvals?: number; // for review
  metric?: { label: string; value: string }; // for published
}

export interface KanbanColumn {
  key: ColumnKey;
  title: string;
  hint: string;
  status: "todo" | "progress" | "review" | "done";
  cards: KanbanCard[];
}

export const board: KanbanColumn[] = [
  {
    key: "ideas",
    title: "Strategy & Ideas",
    hint: "To-do",
    status: "todo",
    cards: [
      {
        id: "i-1",
        title: "Q1 hero narrative for product reveal",
        description: "Define the core message pillars across all channels.",
        agent: { name: "Brand Strategist", icon: Sparkles, tone: "primary" },
        channel: "LinkedIn",
        due: "Mon",
      },
      {
        id: "i-2",
        title: "Audience segmentation for Eid campaign",
        agent: { name: "Marketing Expert", icon: TrendingUp, tone: "secondary" },
        channel: "Email",
        due: "Wed",
      },
      {
        id: "i-3",
        title: "Brainstorm: short-form education series",
        description: "Gene G-23 is over-performing — explore 6 angles.",
        agent: { name: "Brand Strategist", icon: Sparkles, tone: "primary" },
        channel: "TikTok",
      },
    ],
  },
  {
    key: "generating",
    title: "AI Generating",
    hint: "In progress",
    status: "progress",
    cards: [
      {
        id: "g-1",
        title: "Caption set · feature drop",
        description: "8 variants in 3 tones",
        agent: { name: "Copywriter", icon: PenLine, tone: "tertiary" },
        channel: "Instagram",
        progress: 72,
      },
      {
        id: "g-2",
        title: "Hero visual — winter palette",
        agent: { name: "Visual Designer", icon: ImageIcon, tone: "rose" },
        channel: "Instagram",
        progress: 41,
      },
      {
        id: "g-3",
        title: "30s explainer with avatar",
        description: "HeyGen render in queue",
        agent: { name: "Video Creator", icon: Video, tone: "amber" },
        channel: "TikTok",
        progress: 18,
      },
    ],
  },
  {
    key: "review",
    title: "Client Review",
    hint: "In review",
    status: "review",
    cards: [
      {
        id: "r-1",
        title: "3 captions awaiting approval",
        description: "Tone: warm, expert. Brand DNA · 96% match.",
        agent: { name: "Copywriter", icon: PenLine, tone: "tertiary" },
        channel: "Instagram",
        approvals: 3,
      },
      {
        id: "r-2",
        title: "Carousel — 6 slides",
        agent: { name: "Visual Designer", icon: ImageIcon, tone: "rose" },
        channel: "LinkedIn",
        approvals: 1,
      },
    ],
  },
  {
    key: "published",
    title: "Published",
    hint: "Complete",
    status: "done",
    cards: [
      {
        id: "p-1",
        title: "Story series · behind the scenes",
        agent: { name: "Analyst & Growth", icon: LineChart, tone: "emerald" },
        channel: "Instagram",
        metric: { label: "Reach", value: "84.2K" },
      },
      {
        id: "p-2",
        title: "Newsletter — Jan recap",
        agent: { name: "Marketing Expert", icon: Megaphone, tone: "secondary" },
        channel: "Email",
        metric: { label: "Open rate", value: "47%" },
      },
      {
        id: "p-3",
        title: "Reel · educational drop #4",
        agent: { name: "Video Creator", icon: Video, tone: "amber" },
        channel: "TikTok",
        metric: { label: "Views", value: "211K" },
      },
    ],
  },
];
