import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface VitalCardProps {
  title: string;
  icon?: ReactNode;
  value: string | number;
  unit?: string;
  delta?: number; // % change vs previous period
  status?: "good" | "watch" | "alert";
  children?: ReactNode;
  className?: string;
}

const statusDot: Record<NonNullable<VitalCardProps["status"]>, string> = {
  good: "bg-success",
  watch: "bg-warning",
  alert: "bg-danger",
};

export function VitalCard({
  title,
  icon,
  value,
  unit,
  delta,
  status,
  children,
  className,
}: VitalCardProps) {
  const t = useTranslations("common");
  const TrendIcon =
    delta === undefined ? null : delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
  const trendColor =
    delta === undefined
      ? ""
      : delta > 0
        ? "text-success"
        : delta < 0
          ? "text-danger"
          : "text-muted-foreground";

  return (
    <div className={cn("vital-card flex flex-col gap-4", className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {icon && (
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-primary-container text-primary">
              {icon}
            </div>
          )}
          <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        </div>
        {status && (
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span className={cn("h-2 w-2 rounded-full", statusDot[status])} />
            {status === "good" ? t("healthy") : status === "watch" ? t("watch") : t("alert")}
          </span>
        )}
      </div>

      <div className="flex items-baseline gap-2">
        <span className="metric-display">{value}</span>
        {unit && <span className="text-xl text-muted-foreground">{unit}</span>}
      </div>

      {delta !== undefined && TrendIcon && (
        <div className={cn("flex items-center gap-1.5 text-sm font-medium", trendColor)}>
          <TrendIcon className="h-4 w-4" />
          <span>
            {delta > 0 ? "+" : ""}
            {delta.toFixed(1)}%
          </span>
          <span className="text-muted-foreground font-normal">{t("vsLastWeek")}</span>
        </div>
      )}

      {children}
    </div>
  );
}
