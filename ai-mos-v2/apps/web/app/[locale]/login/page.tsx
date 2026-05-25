"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { Sparkles, Eye, EyeOff, Loader2 } from "lucide-react";
import { FcGoogle } from "react-icons/fc";

import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

type Mode = "signin" | "signup";

export default function LoginPage() {
  const t = useTranslations("auth");
  const locale = useLocale();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") || `/${locale}/dashboard`;

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/${locale}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      },
    });
    if (error) {
      toast.error(error.message);
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);

    if (mode === "signin") {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      toast.success(t("welcomeBack"));
      window.location.href = redirectTo;
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) {
        toast.error(error.message);
        setLoading(false);
        return;
      }
      toast.success(t("accountCreated"), {
        description: t("checkEmailForConfirmation"),
      });
      setMode("signin");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      {/* Header controls */}
      <div className="fixed top-4 right-4 flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
      <div className="flex w-full max-w-sm flex-col gap-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-primary to-tertiary text-white shadow-soft-md">
            <Sparkles className="h-7 w-7" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-semibold tracking-tight">
              AI-MOS
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("tagline")}
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-3xl bg-surface p-6 md:p-8 shadow-soft-md">
          <div className="flex items-center gap-1 rounded-2xl bg-surface-container p-1">
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`
                flex-1 rounded-xl py-2 text-sm font-semibold transition-all
                ${mode === "signin" ? "bg-surface text-foreground shadow-soft-xs" : "text-muted-foreground"}
              `}
            >
              {t("signIn")}
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`
                flex-1 rounded-xl py-2 text-sm font-semibold transition-all
                ${mode === "signup" ? "bg-surface text-foreground shadow-soft-xs" : "text-muted-foreground"}
              `}
            >
              {t("signUp")}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-5">
            {/* Google OAuth */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="flex items-center justify-center gap-3 rounded-2xl border border-outline/60 bg-surface px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-container disabled:opacity-50"
            >
              <FcGoogle className="h-5 w-5" />
              {t("continueWithGoogle")}
            </button>

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-outline/60" />
              <span className="text-xs text-muted-foreground">{t("or")}</span>
              <div className="h-px flex-1 bg-outline/60" />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">{t("email")}</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("emailPlaceholder")}
                autoComplete="email"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="password">{t("password")}</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("passwordPlaceholder")}
                  autoComplete={
                    mode === "signin" ? "current-password" : "new-password"
                  }
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  tabIndex={-1}
                  title={showPassword ? t("hidePassword") : t("showPassword")}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              loading={loading}
              disabled={!email || !password}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : mode === "signin" ? (
                t("signIn")
              ) : (
                t("signUp")
              )}
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          {t("termsAgreement")}
        </p>
      </div>
    </div>
  );
}
