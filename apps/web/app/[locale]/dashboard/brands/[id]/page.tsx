"use client";

import { use } from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Mic,
  Shield,
  Palette,
  Sparkles,
  RefreshCcw,
  Globe,
  Briefcase,
  Calendar,
  Megaphone,
  TrendingUp,
  Heart,
  Type,
  AlertOctagon,
  Quote,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import {
  useBrandDNA,
  useRegenerateDna,
} from "@/lib/hooks/use-brand-dna";
import type { BrandDNARow } from "@/lib/api/brand";
import { cn } from "@/lib/utils";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function BrandDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const { data, isLoading, error, refetch, isFetching } = useBrandDNA(id);
  const regenerate = useRegenerateDna(id);
  const t = useTranslations("brand");
  const locale = useLocale();

  const handleRegenerate = () => {
    if (regenerate.isPending) return;
    regenerate.mutate(undefined, {
      onSuccess: () => {
        toast.success(t("regenerateDNA"), {
          description: t("memoryBankRefreshed"),
        });
      },
      onError: (err) => {
        toast.error(t("loadError"), { description: err.message });
      },
    });
  };

  return (
    <AppShell>
      <div className="wide-canvas flex flex-col gap-7">
        <Link
          href={`/${locale}/dashboard`}
          className="inline-flex w-fit items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-surface-container hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToDashboard")}
        </Link>

        {isLoading && <BrandDetailSkeleton />}

        {error && (
          <ErrorPanel
            message={error.message}
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        )}

        {data && (
          <>
            <BrandOverview
              brand={data.brand}
              onRegenerate={handleRegenerate}
              regenerating={regenerate.isPending}
              hasDna={Boolean(data.dna)}
            />

            {data.dna ? (
              <DNAVitalCards dna={data.dna} />
            ) : (
              <EmptyDnaPanel
                brandName={data.brand.name}
                onRegenerate={handleRegenerate}
                regenerating={regenerate.isPending}
              />
            )}

            <CampaignsPlaceholder brandName={data.brand.name} />
          </>
        )}
      </div>
    </AppShell>
  );
}

// ---------------------------------------------------------------------------
// Brand Overview
// ---------------------------------------------------------------------------
function BrandOverview({
  brand,
  onRegenerate,
  regenerating,
  hasDna,
}: {
  brand: {
    id: string;
    name: string;
    industry: string | null;
    website: string | null;
    created_at: string;
  };
  onRegenerate: () => void;
  regenerating: boolean;
  hasDna: boolean;
}) {
  const created = new Date(brand.created_at).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const t = useTranslations("brand");

  return (
    <section className="rounded-3xl bg-surface p-6 md:p-8 shadow-soft-md">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-5 min-w-0">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-500 via-pink-500 to-amber-400 text-white shadow-soft-md">
            <span className="font-display text-2xl font-bold">
              {initials(brand.name)}
            </span>
          </div>
          <div className="flex flex-col gap-1.5 min-w-0">
            <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
              {t("brand")}
            </span>
            <h1 className="font-display text-3xl md:text-4xl font-semibold tracking-tight truncate">
              {brand.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-muted-foreground">
              {brand.industry && (
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5" />
                  {brand.industry}
                </span>
              )}
              {brand.website && (
                <a
                  href={brand.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-foreground"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {brand.website.replace(/^https?:\/\//, "")}
                </a>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" />
                {t("created")} {created}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="primary"
            onClick={onRegenerate}
            loading={regenerating}
            disabled={!hasDna && !regenerating}
            title={!hasDna ? t("noDNA") : undefined}
          >
            <RefreshCcw className={cn("h-4 w-4", regenerating && "animate-spin")} />
            {regenerating ? t("regenerating") : t("regenerateDNA")}
          </Button>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 3 Vital Cards
// ---------------------------------------------------------------------------
function DNAVitalCards({ dna }: { dna: BrandDNARow }) {
  return (
    <section className="grid gap-5 lg:grid-cols-3">
      <VoiceToneCard tone={dna.tone} />
      <RulesCard rules={dna.rules} />
      <VisualIdentityCard visual={dna.visual_identity} />
    </section>
  );
}

function CardShell({
  icon,
  iconBg,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <article className="vital-card flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-2xl",
            iconBg
          )}
        >
          {icon}
        </span>
        <div className="flex flex-col leading-tight">
          <h3 className="font-display text-lg font-semibold tracking-tight">
            {title}
          </h3>
          <span className="text-xs text-muted-foreground">{subtitle}</span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4">{children}</div>
    </article>
  );
}

function VoiceToneCard({ tone }: { tone: BrandDNARow["tone"] }) {
  const t = useTranslations("brand");
  return (
    <CardShell
      icon={<Mic className="h-5 w-5 text-emerald-700" />}
      iconBg="bg-emerald-50"
      title={t("voiceAndTone")}
      subtitle={t("howYourBrandSounds")}
    >
      {tone.voice && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-1.5">
            {t("voice")}
          </p>
          <p className="font-display text-xl font-semibold leading-snug text-balance">
            {tone.voice}
          </p>
        </div>
      )}

      {tone.personality_traits && tone.personality_traits.length > 0 && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
            {t("personality")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {tone.personality_traits.map((trait) => (
              <span
                key={trait}
                className="rounded-pill bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700"
              >
                {trait}
              </span>
            ))}
          </div>
        </div>
      )}

      {tone.examples && tone.examples.length > 0 && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
            {t("soundsLike")}
          </p>
          <ul className="flex flex-col gap-2.5">
            {tone.examples.slice(0, 3).map((example, i) => (
              <li
                key={i}
                className="flex gap-2.5 rounded-2xl bg-surface-container p-3 text-sm leading-relaxed"
              >
                <Quote className="h-3.5 w-3.5 shrink-0 mt-1 text-muted-foreground" />
                <span className="italic text-foreground/90">{example}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </CardShell>
  );
}

function RulesCard({ rules }: { rules: BrandDNARow["rules"] }) {
  const t = useTranslations("brand");
  return (
    <CardShell
      icon={<Shield className="h-5 w-5 text-sky-700" />}
      iconBg="bg-sky-50"
      title={t("rulesAndTaboos")}
      subtitle={t("guardrails")}
    >
      {rules.dos && rules.dos.length > 0 && (
        <RuleList
          label={t("always")}
          items={rules.dos}
          tone="success"
        />
      )}
      {rules.donts && rules.donts.length > 0 && (
        <RuleList
          label={t("never")}
          items={rules.donts}
          tone="danger"
        />
      )}
      {rules.taboo_words && rules.taboo_words.length > 0 && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
            <AlertOctagon className="h-3.5 w-3.5" />
            {t("tabooWords")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {rules.taboo_words.map((word) => (
              <span
                key={word}
                className="rounded-pill bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700"
              >
                {word}
              </span>
            ))}
          </div>
        </div>
      )}
    </CardShell>
  );
}

function RuleList({
  label,
  items,
  tone,
}: {
  label: string;
  items: string[];
  tone: "success" | "danger";
}) {
  const dotClass = tone === "success" ? "bg-emerald-500" : "bg-rose-500";
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
        {label}
      </p>
      <ul className="flex flex-col gap-1.5">
        {items.slice(0, 5).map((item, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            <span
              className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", dotClass)}
            />
            <span className="text-foreground/90 leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function VisualIdentityCard({ visual }: { visual: BrandDNARow["visual_identity"] }) {
  const t = useTranslations("brand");
  const colors = visual.colors;
  const typo = visual.typography;
  return (
    <CardShell
      icon={<Palette className="h-5 w-5 text-violet-700" />}
      iconBg="bg-violet-50"
      title={t("visualIdentity")}
      subtitle={t("paletteTypographyImagery")}
    >
      {colors && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
            {t("palette")}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {colors.primary && (
              <Swatch hex={colors.primary} label={t("primary")} big />
            )}
            {colors.secondary && (
              <Swatch hex={colors.secondary} label={t("secondary")} />
            )}
            {colors.accents?.map((hex, i) => (
              <Swatch key={hex + i} hex={hex} label={`${t("accent")} ${i + 1}`} />
            ))}
          </div>
        </div>
      )}

      {typo && (typo.heading || typo.body) && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
            <Type className="h-3.5 w-3.5" />
            {t("typography")}
          </p>
          <div className="flex flex-col gap-1.5 text-sm">
            {typo.heading && (
              <div className="flex items-baseline justify-between">
                <span className="text-muted-foreground">{t("heading")}</span>
                <span className="font-semibold">{typo.heading}</span>
              </div>
            )}
            {typo.body && (
              <div className="flex items-baseline justify-between">
                <span className="text-muted-foreground">{t("body")}</span>
                <span className="font-semibold">{typo.body}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {visual.imagery && (
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
            {t("imagery")}
          </p>
          <p className="text-sm leading-relaxed text-foreground/90 rounded-2xl bg-surface-container p-3">
            {visual.imagery}
          </p>
        </div>
      )}
    </CardShell>
  );
}

function Swatch({
  hex,
  label,
  big = false,
}: {
  hex: string;
  label: string;
  big?: boolean;
}) {
  const safe = hex.startsWith("#") ? hex : `#${hex}`;
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-1.5 rounded-2xl bg-surface-container p-2.5",
        big ? "min-w-[88px]" : "min-w-[72px]"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "rounded-2xl ring-1 ring-outline/40 shadow-soft-xs",
          big ? "h-14 w-14" : "h-10 w-10"
        )}
        style={{ backgroundColor: safe }}
      />
      <span className="text-[10px] font-mono uppercase text-muted-foreground">
        {safe}
      </span>
      <span className="text-[10px] font-medium text-foreground/80">{label}</span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Empty / error states
// ---------------------------------------------------------------------------
function EmptyDnaPanel({
  brandName,
  onRegenerate,
  regenerating,
}: {
  brandName: string;
  onRegenerate: () => void;
  regenerating: boolean;
}) {
  const t = useTranslations("brand");
  return (
    <section className="vital-card flex flex-col items-center gap-3 text-center py-12">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-tertiary-container text-tertiary">
        <Sparkles className="h-6 w-6" />
      </div>
      <h2 className="font-display text-xl font-semibold tracking-tight">
        {t("noDNA")}
      </h2>
      <p className="text-sm text-muted-foreground max-w-md">
        {t("noDNADescription", { name: brandName })}
      </p>
      <Button variant="primary" onClick={onRegenerate} loading={regenerating}>
        <Sparkles className="h-4 w-4" />
        {t("generateDNA")}
      </Button>
    </section>
  );
}

function ErrorPanel({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  const t = useTranslations("brand");
  return (
    <section className="vital-card flex flex-col items-center gap-3 text-center py-12">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-700">
        <AlertOctagon className="h-6 w-6" />
      </div>
      <h2 className="font-display text-xl font-semibold tracking-tight">
        {t("loadError")}
      </h2>
      <p className="text-sm text-muted-foreground max-w-md">{message}</p>
      <Button variant="secondary" onClick={onRetry} loading={isRetrying}>
        <RefreshCcw className="h-4 w-4" />
        {t("tryAgain")}
      </Button>
    </section>
  );
}

function BrandDetailSkeleton() {
  return (
    <div className="flex flex-col gap-7 animate-pulse">
      <div className="h-32 rounded-3xl bg-surface-container" />
      <div className="grid gap-5 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-72 rounded-3xl bg-surface-container" />
        ))}
      </div>
      <div className="h-40 rounded-3xl bg-surface-container" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Campaigns / Engagement placeholder
// ---------------------------------------------------------------------------
function CampaignsPlaceholder({ brandName }: { brandName: string }) {
  const t = useTranslations("brand");
  return (
    <section className="vital-card flex flex-col gap-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <Megaphone className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <h2 className="font-display text-lg font-semibold tracking-tight">
              {t("campaignsAndEngagement")}
            </h2>
            <span className="text-xs text-muted-foreground">
              {t("campaignsDescription", { name: brandName })}
            </span>
          </div>
        </div>
        <Button variant="secondary" disabled>
          <Sparkles className="h-4 w-4" />
          {t("generateFirstCampaign")}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <PlaceholderMetric
          icon={<Megaphone className="h-4 w-4" />}
          label={t("activeCampaigns")}
          value="0"
        />
        <PlaceholderMetric
          icon={<Heart className="h-4 w-4" />}
          label={t("engagement")}
          value="—"
        />
        <PlaceholderMetric
          icon={<TrendingUp className="h-4 w-4" />}
          label={t("roi30d")}
          value="—"
        />
      </div>
    </section>
  );
}

function PlaceholderMetric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-surface-container p-4 flex flex-col gap-1">
      <span className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className="font-display text-2xl font-semibold text-muted-foreground">
        {value}
      </span>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "?";
}
