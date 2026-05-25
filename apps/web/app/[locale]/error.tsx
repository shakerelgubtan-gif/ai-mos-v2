"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common");

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error("[Global Error Boundary]", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-danger/10 text-danger">
        <AlertTriangle className="h-8 w-8" />
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="font-display text-2xl font-semibold tracking-tight">
          {t("somethingWentWrong")}
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          {t("errorDescription")}
        </p>
        {error.digest && (
          <code className="mt-2 rounded-lg bg-surface-container px-3 py-1 text-xs text-muted-foreground">
            {error.digest}
          </code>
        )}
      </div>

      <button
        onClick={reset}
        className="inline-flex items-center gap-2 rounded-2xl bg-foreground px-5 py-2.5 text-sm font-semibold text-background shadow-soft-md transition-all hover:shadow-soft-lg"
      >
        <RefreshCcw className="h-4 w-4" />
        {t("tryAgain")}
      </button>
    </div>
  );
}
