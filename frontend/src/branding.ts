
const env = import.meta.env as Record<string, string | undefined>;

const DEFAULT_DOCS_URL = "https://docs.arc-reel.com";

function fallback(value: string | undefined, defaultValue: string): string {
  if (typeof value !== "string") return defaultValue;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : defaultValue;
}

function normalizeBaseUrl(value: string | undefined, defaultValue: string): string {
  const normalized = fallback(value, defaultValue).replace(/\/+$/, "");
  return normalized.length > 0 ? normalized : defaultValue;
}

export const BRAND = {
  name: fallback(env.VITE_BRAND_NAME, "YV Art"),
  shortName: fallback(env.VITE_BRAND_SHORT_NAME, "YV Art"),
  tagline: fallback(env.VITE_BRAND_TAGLINE, "Робочий простір AI-відеопродакшну з Agent"),
  description: fallback(
    env.VITE_BRAND_DESCRIPTION,
    "Робочий простір для створення AI-відео: єдине керування проєктами, сценаріями, розкадровками, генерацією відео та діалогом з Agent.",
  ),
  docsUrl: normalizeBaseUrl(env.VITE_BRAND_DOCS_URL, DEFAULT_DOCS_URL),
} as const;

export const BRAND_DOCUMENT_TITLE = `${BRAND.name} · ${BRAND.tagline}`;

export function getDocsUrl(language: string | undefined, baseUrl: string = BRAND.docsUrl): string {
  const base = normalizeBaseUrl(baseUrl, DEFAULT_DOCS_URL);
  const normalizedLanguage = (language ?? "").trim().toLowerCase();
  if (
    normalizedLanguage === "zh"
    || normalizedLanguage.startsWith("zh-")
    || normalizedLanguage.startsWith("zh_")
  ) {
    return `${base}/`;
  }
  return `${base}/en/`;
}

