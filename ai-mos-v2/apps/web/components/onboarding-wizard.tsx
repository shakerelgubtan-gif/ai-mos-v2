"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Building2,
  Globe,
  Briefcase,
  Check,
  PenLine,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { onboardBrand } from "@/lib/api/onboard";

type Step = 1 | 2;

interface FormState {
  brand_name: string;
  industry: string;
  website: string;
  brief_text: string;
}

const initialForm: FormState = {
  brand_name: "",
  industry: "",
  website: "",
  brief_text: "",
};

function useLoaderMessages() {
  const t = useTranslations("onboarding");
  return [
    t("loader1"),
    t("loader2"),
    t("loader3"),
    t("loader4"),
    t("loader5"),
    t("loader6"),
  ];
}

export function OnboardingWizard() {
  const t = useTranslations("onboarding");
  const locale = useLocale();
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(false);

  const setField =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const canContinueStep1 = form.brand_name.trim().length >= 2;
  const canSubmitStep2 = form.brief_text.trim().length >= 10;

  const handleSubmit = async () => {
    if (!canSubmitStep2 || loading) return;

    setLoading(true);
    try {
      const res = await onboardBrand({
        brand_name: form.brand_name.trim(),
        industry: form.industry.trim() || undefined,
        website: form.website.trim() || undefined,
        brief_text: form.brief_text.trim(),
      });

      toast.success(t("success"), {
        description: t("openingHQ", { name: form.brand_name }),
      });

      // Small delay so the toast is visible before navigation.
      setTimeout(
        () => router.replace(`/${locale}/dashboard/brands/${res.brand_id}` as any),
        600
      );
      // Keep loading=true so the wizard stays in the loading state during nav.
    } catch (err) {
      const message = err instanceof Error ? err.message : t("error");
      toast.error(t("error"), { description: message });
      setLoading(false);
    }
  };

  if (loading) return <OnboardingLoader brandName={form.brand_name} />;

  return (
    <div className="flex flex-col gap-6">
      {/* Top row: back & step indicator */}
      <div className="flex items-center justify-between">
        <button
          onClick={() =>
            step === 1 ? router.push(`/${locale}/dashboard`) : setStep(1)
          }
          className="inline-flex items-center gap-1.5 rounded-pill px-3 py-1.5 text-sm font-medium text-muted-foreground hover:bg-surface-container hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {step === 1 ? t("back") : t("previous")}
        </button>
        <Stepper step={step} />
      </div>

      <Card className="overflow-hidden">
        <CardHeader>
          <span className="chip w-fit">
            <Sparkles className="h-3.5 w-3.5" />
            {t("brandStrategistAgent")}
          </span>
          {step === 1 ? (
            <>
              <CardTitle>{t("title")}</CardTitle>
              <CardDescription>
                {t("subtitle")}
              </CardDescription>
            </>
          ) : (
            <>
              <CardTitle>{t("step2")}</CardTitle>
              <CardDescription>
                {t("briefHelp")}
              </CardDescription>
            </>
          )}
        </CardHeader>

        <CardContent>
          {step === 1 ? (
            <Step1Fields form={form} setField={setField} />
          ) : (
            <Step2Fields form={form} setField={setField} />
          )}
        </CardContent>

        <CardFooter className="justify-end gap-3 pt-2">
          {step === 2 && (
            <Button variant="ghost" onClick={() => setStep(1)} type="button">
              {t("back")}
            </Button>
          )}
          {step === 1 ? (
            <Button
              variant="primary"
              size="lg"
              disabled={!canContinueStep1}
              onClick={() => setStep(2)}
            >
              {t("next")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="primary"
              size="lg"
              disabled={!canSubmitStep2}
              onClick={handleSubmit}
            >
              <Sparkles className="h-4 w-4" />
              {t("submit")}
            </Button>
          )}
        </CardFooter>
      </Card>

      <p className="text-center text-xs text-muted-foreground">
        {t("briefProcessed")}
      </p>
    </div>
  );
}

// ----------------------------------------------------------------------
// Stepper
// ----------------------------------------------------------------------
function Stepper({ step }: { step: Step }) {
  const t = useTranslations("onboarding");
  return (
    <div className="flex items-center gap-3">
      <Dot active={step >= 1} done={step > 1} />
      <span
        className={cn(
          "h-px w-8 transition-colors duration-300",
          step > 1 ? "bg-primary" : "bg-outline"
        )}
      />
      <Dot active={step >= 2} done={false} />
      <span className="ms-2 text-xs font-medium uppercase tracking-widest text-muted-foreground">
        {t("stepOf", { step, total: 2 })}
      </span>
    </div>
  );
}

function Dot({ active, done }: { active: boolean; done: boolean }) {
  return (
    <span
      className={cn(
        "flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold transition-all duration-300",
        done && "bg-primary text-primary-foreground",
        !done && active && "bg-primary text-primary-foreground shadow-soft-sm",
        !done && !active && "bg-surface-container text-muted-foreground"
      )}
    >
      {done ? <Check className="h-3 w-3" /> : null}
    </span>
  );
}

// ----------------------------------------------------------------------
// Step 1 — Basic info
// ----------------------------------------------------------------------
function Step1Fields({
  form,
  setField,
}: {
  form: FormState;
  setField: (
    key: keyof FormState
  ) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
}) {
  const t = useTranslations("onboarding");
  return (
    <div className="flex flex-col gap-5">
      <FieldRow
        label={t("brandName")}
        required
        icon={<Building2 className="h-4 w-4" />}
        hint={t("atLeast2Chars")}
      >
        <Input
          autoFocus
          value={form.brand_name}
          onChange={setField("brand_name")}
          placeholder={t("brandNamePlaceholder")}
        />
      </FieldRow>

      <FieldRow
        label={t("industry")}
        icon={<Briefcase className="h-4 w-4" />}
        optional
      >
        <Input
          value={form.industry}
          onChange={setField("industry")}
          placeholder={t("industryPlaceholder")}
        />
      </FieldRow>

      <FieldRow label={t("website")} icon={<Globe className="h-4 w-4" />} optional>
        <Input
          value={form.website}
          onChange={setField("website")}
          placeholder={t("websitePlaceholder")}
          inputMode="url"
        />
      </FieldRow>
    </div>
  );
}

// ----------------------------------------------------------------------
// Step 2 — The Brief
// ----------------------------------------------------------------------
function Step2Fields({
  form,
  setField,
}: {
  form: FormState;
  setField: (
    key: keyof FormState
  ) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
}) {
  const t = useTranslations("onboarding");
  const length = form.brief_text.length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-surface-container p-4 text-sm">
        <span className="font-semibold text-foreground">{form.brand_name}</span>
        {form.industry && (
          <>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">{form.industry}</span>
          </>
        )}
        {form.website && (
          <>
            <span className="text-muted-foreground">·</span>
            <a
              href={form.website}
              target="_blank"
              rel="noreferrer"
              className="text-primary underline-offset-2 hover:underline"
            >
              {form.website.replace(/^https?:\/\//, "")}
            </a>
          </>
        )}
      </div>

      <FieldRow
        label={t("brief")}
        required
        icon={<PenLine className="h-4 w-4" />}
        hint={t("charsMin10", { count: length })}
      >
        <Textarea
          autoFocus
          rows={9}
          value={form.brief_text}
          onChange={setField("brief_text")}
          placeholder={t("briefPlaceholder")}
        />
      </FieldRow>

      <ul className="grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
        {[
          t("toneOfVoice"),
          t("audience"),
          t("dosDonts"),
          t("visualIdentity"),
        ].map((item) => (
          <li key={item} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/70" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ----------------------------------------------------------------------
// Field row helper
// ----------------------------------------------------------------------
function FieldRow({
  label,
  icon,
  hint,
  required,
  optional,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  hint?: string;
  required?: boolean;
  optional?: boolean;
  children: React.ReactNode;
}) {
  const t = useTranslations("onboarding");
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label className="flex items-center gap-2">
          {icon && <span className="text-muted-foreground">{icon}</span>}
          {label}
          {required && <span className="text-danger">*</span>}
          {optional && (
            <span className="ms-1 text-xs font-normal text-muted-foreground">
              ({t("optional")})
            </span>
          )}
        </Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

// ----------------------------------------------------------------------
// Loading screen with rotating messages
// ----------------------------------------------------------------------
function OnboardingLoader({ brandName }: { brandName: string }) {
  const [messageIndex, setMessageIndex] = useState(0);
  const t = useTranslations("onboarding");
  const loaderMessages = useLoaderMessages();

  useEffect(() => {
    const id = setInterval(
      () => setMessageIndex((i) => (i + 1) % loaderMessages.length),
      1800
    );
    return () => clearInterval(id);
  }, [loaderMessages]);

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col items-center gap-6 px-8 py-16 text-center">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-primary via-tertiary to-secondary text-white shadow-soft-lg">
            <Sparkles className="h-9 w-9" />
          </div>
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 animate-ping rounded-3xl bg-primary/30"
          />
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="font-display text-2xl md:text-3xl font-semibold tracking-tight text-balance">
            {t("analyzingDNA", { name: brandName || t("brand") })}
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {loaderMessages[messageIndex]}
          </p>
        </div>

        {/* Indeterminate progress bar */}
        <div className="relative h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-surface-container">
          <span className="absolute inset-y-0 start-0 w-1/3 rounded-full bg-gradient-to-r from-primary to-tertiary animate-[ring-fill_1.6s_ease-in-out_infinite]" />
        </div>

        <p className="text-xs text-muted-foreground">
          {t("dontClose")}
        </p>
      </div>
    </Card>
  );
}
