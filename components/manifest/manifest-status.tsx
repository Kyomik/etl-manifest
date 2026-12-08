import { AlertCircle, CheckCircle2 } from "lucide-react";

export function ManifestStatus({ status, message }: { status: "success" | "error"; message: string }) {
  const success = status === "success";
  return <div role={success ? "status" : "alert"} className={`mt-4 flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm ${success ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{success ? <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> : <AlertCircle className="mt-0.5 size-4 shrink-0" />}<span>{message}</span></div>;
}
