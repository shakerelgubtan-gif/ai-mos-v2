import { useTranslations } from "next-intl";
import { Sparkles, Bell, Settings } from "lucide-react";

export function TopNav() {
  const t = useTranslations("sidebar");
  return (
    <header className="sticky top-0 z-40 w-full border-b border-outline/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-tertiary text-white shadow-soft-sm">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-base font-semibold tracking-tight">
              AI-MOS
            </span>
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
              {t("tagline")}
            </span>
          </div>
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {[t("dashboard"), t("campaigns"), t("content"), t("brandDNA")].map((item, i) => (
            <a
              key={item}
              href="#"
              className={
                "rounded-pill px-4 py-2 text-sm font-medium transition-all duration-200 ease-in-out " +
                (i === 0
                  ? "bg-surface-container-high text-foreground"
                  : "text-muted-foreground hover:bg-surface-container hover:text-foreground")
              }
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button className="rounded-pill p-2.5 text-muted-foreground transition-colors hover:bg-surface-container hover:text-foreground">
            <Bell className="h-5 w-5" />
          </button>
          <button className="rounded-pill p-2.5 text-muted-foreground transition-colors hover:bg-surface-container hover:text-foreground">
            <Settings className="h-5 w-5" />
          </button>
          <div className="ml-1 h-9 w-9 rounded-full bg-gradient-to-br from-secondary to-primary ring-2 ring-surface" />
        </div>
      </div>
    </header>
  );
}
