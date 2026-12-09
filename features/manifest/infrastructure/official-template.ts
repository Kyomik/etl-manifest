import path from "node:path";
import { manifestServerConfig } from "@/config/manifest-server";

export const OFFICIAL_MANIFEST_TEMPLATE = {
  sourceFile: "format bongkar.xls",
  runtimeFile: manifestServerConfig.templateFile,
} as const;

export function officialManifestTemplatePath(root: string) {
  return path.join(root, "assets", OFFICIAL_MANIFEST_TEMPLATE.runtimeFile);
}
