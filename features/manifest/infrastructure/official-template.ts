import path from "node:path";
import { manifestServerConfig } from "@/config/manifest-server";

export const OFFICIAL_MANIFEST_TEMPLATE = {
  bongkar: { sourceFile: "format bongkar.xls", runtimeFile: manifestServerConfig.templates.bongkar },
  muat: { sourceFile: "format_muat.xls", runtimeFile: manifestServerConfig.templates.muat },
} as const;

export function officialManifestTemplatePath(root: string, mode: "bongkar" | "muat") {
  return path.join(root, "assets", OFFICIAL_MANIFEST_TEMPLATE[mode].runtimeFile);
}
