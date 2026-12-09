"use client";

import { Toast } from "@/components/ui/toast";

export function ManifestStatus({ status, message, onDismiss }: { status: "success" | "error"; message: string; onDismiss?: () => void }) {
  return <Toast tone={status} message={message} duration={status === "success" ? 5000 : 7000} onDismiss={onDismiss} />;
}
