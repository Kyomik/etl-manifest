import { FileSpreadsheet } from "lucide-react";
import { ManifestWorkspace } from "@/components/manifest-workspace";

export default function Home() {
  return <main className="h-dvh overflow-hidden bg-[#f4f1ea] text-[#18212b] max-md:h-auto max-md:min-h-dvh"><div className="mx-auto flex h-full max-w-6xl flex-col px-5 py-4 sm:px-8 sm:py-5"><header className="relative z-10 flex h-8 shrink-0 items-center"><div className="flex items-center gap-2"><div className="grid size-7 place-items-center rounded-full bg-[#d9ff52] text-[#18212b]"><FileSpreadsheet className="size-3.5" /></div><span className="text-sm font-bold tracking-[-0.02em]">manifest<span className="text-[#ea5b3f]">.</span></span></div></header><section className="flex min-h-0 flex-1 items-start pt-4 sm:pt-5"><div className="w-full"><ManifestWorkspace /></div></section></div></main>;
}
