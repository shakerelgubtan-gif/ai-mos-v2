import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex w-full rounded-2xl bg-surface p-4 text-sm shadow-soft-xs",
      "transition-shadow duration-150 resize-none leading-relaxed",
      "placeholder:text-muted-foreground",
      "focus-visible:outline-none focus-visible:shadow-soft-sm focus-visible:ring-4 focus-visible:ring-ring/20",
      "disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
