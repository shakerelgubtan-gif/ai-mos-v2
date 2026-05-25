"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      theme="light"
      richColors
      closeButton
      toastOptions={{
        classNames: {
          toast:
            "rounded-2xl shadow-soft-md border-0 bg-surface text-foreground font-sans",
          title: "font-semibold",
          description: "text-muted-foreground",
        },
      }}
    />
  );
}
