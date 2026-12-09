function envOrDefault(name: string, fallback: string) {
  return process.env[name]?.trim() || fallback;
}

export const manifestServerConfig = {
  sourceSheet: envOrDefault("MANIFEST_SOURCE_SHEET", "PPO"),
  targetSheet: envOrDefault("MANIFEST_TARGET_SHEET", "container"),
  packagingSheet: envOrDefault("MANIFEST_PACKAGING_SHEET", "jenis_kemasan"),
  templateFile: envOrDefault("MANIFEST_TEMPLATE_FILE", "format bongkar.xlsx"),
  outputPrefix: envOrDefault("MANIFEST_OUTPUT_PREFIX", "manifest-bongkar"),
};
