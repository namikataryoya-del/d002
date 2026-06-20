const FALLBACK_STACK = "sans-serif";

export function getFontFamily(name: string) {
  const trimmedName = name.trim();

  if (!trimmedName) {
    return FALLBACK_STACK;
  }

  if (trimmedName.includes(",")) {
    return `${trimmedName}, ${FALLBACK_STACK}`;
  }

  return `${JSON.stringify(trimmedName)}, ${FALLBACK_STACK}`;
}

export function applyCase(text: string, mode: "normal" | "upper" | "lower") {
  if (mode === "upper") return text.toLocaleUpperCase();
  if (mode === "lower") return text.toLocaleLowerCase();
  return text;
}
