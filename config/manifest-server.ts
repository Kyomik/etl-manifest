function envOrDefault(name: string, fallback: string) {
  return process.env[name]?.trim() || fallback;
}

export const manifestServerConfig = {
  sheets: {
    bongkarManualSource: envOrDefault("MANIFEST_SOURCE_SHEET", "PPO"),
    bongkarPrefilledSource: envOrDefault("MANIFEST_BONGKAR_PREFILLED_SOURCE_SHEET", "container"),
    muatPrefilledSource: envOrDefault("MANIFEST_MUAT_SOURCE_SHEET", "container-muat"),
    bongkarTarget: envOrDefault("MANIFEST_TARGET_SHEET", "container"),
    muatTarget: envOrDefault("MANIFEST_MUAT_TARGET_SHEET", "container-muat"),
    packaging: envOrDefault("MANIFEST_PACKAGING_SHEET", "jenis_kemasan"),
  },
  templates: {
    bongkar: envOrDefault("MANIFEST_TEMPLATE_FILE", "format bongkar.xlsx"),
    muat: envOrDefault("MANIFEST_MUAT_TEMPLATE_FILE", "format muat.xlsx"),
  },
  outputPrefixes: {
    bongkar: envOrDefault("MANIFEST_OUTPUT_PREFIX", "manifest-bongkar"),
    muat: envOrDefault("MANIFEST_MUAT_OUTPUT_PREFIX", "manifest-muat"),
  },
};
