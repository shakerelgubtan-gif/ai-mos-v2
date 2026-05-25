import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { OnboardingWizard } from "@/components/onboarding-wizard";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

export default function OnboardingPage() {
  const t = useTranslations("onboarding");
  return (
    <div className="min-h-screen bg-background">
      {/* Slim header */}
      <header className="border-b border-outline/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-tertiary text-white shadow-soft-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base font-semibold tracking-tight">
                AI-MOS
              </span>
              <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
                {t("title")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-6 py-10 md:py-16">
        <OnboardingWizard />
      </main>
    </div>
  );
}
