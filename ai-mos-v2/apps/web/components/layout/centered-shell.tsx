import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CenteredShellProps {
  children: ReactNode;
  className?: string;
}

/**
 * The canonical centered canvas for AI-MOS.
 * Enforces max-w-5xl, horizontal centering, generous vertical rhythm.
 * Used by every authenticated page to deliver the Google-Health-2026 feel.
 */
export function CenteredShell({ children, className }: CenteredShellProps) {
  return (
    <main className={cn("app-canvas", className)}>
      <div className="flex flex-col gap-8">{children}</div>
    </main>
  );
}
