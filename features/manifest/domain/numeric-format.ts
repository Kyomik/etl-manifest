export function normalizeNumericSeparator(value: string) {
  const compact = value.replace(/\s/g, "");
  const lastComma = compact.lastIndexOf(",");
  const lastDot = compact.lastIndexOf(".");

  if (lastComma >= 0 && lastDot >= 0) {
    const decimalSeparator = lastComma > lastDot ? "," : ".";
    const thousandsSeparator = decimalSeparator === "," ? "." : ",";
    return compact.replaceAll(thousandsSeparator, "").replace(decimalSeparator, ".");
  }

  return compact.replace(",", ".");
}

export function parseNumericValue(value: string) {
  const normalized = normalizeNumericSeparator(value);
  if (!/^\d+(\.\d+)?$/.test(normalized)) throw new Error(`Berat tidak valid: "${value}".`);
  return Number(normalized);
}

export function kilogramsToTons(value: string) {
  return parseNumericValue(value) / 1000;
}

export function formatTons(value: number) {
  return value.toFixed(3).replace(/\.?0+$/, "");
}

export function formatKilogramsAsTons(value: string) {
  return formatTons(kilogramsToTons(value));
}
