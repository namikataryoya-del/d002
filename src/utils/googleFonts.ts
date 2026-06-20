import type { FontCandidate, FontCategory } from "../types";

const loadedFamilies = new Set<string>();

export function hasGoogleFontsApiKey() {
  const apiKey = getGoogleFontsApiKey();
  return Boolean(apiKey && apiKey !== "your_google_fonts_api_key_here");
}

export function loadGoogleFont(family: string) {
  const normalizedFamily = family.trim();

  if (!normalizedFamily || loadedFamilies.has(normalizedFamily.toLowerCase())) {
    return;
  }

  const familyQuery = normalizedFamily.replace(/\s+/g, "+");
  const link = document.createElement("link");

  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${familyQuery}:wght@300;400;500;600;700;800;900&display=swap`;
  link.dataset.logoFontComparator = normalizedFamily;
  link.onerror = () => {
    link.dataset.loadError = "true";
  };

  document.head.appendChild(link);
  loadedFamilies.add(normalizedFamily.toLowerCase());
}

type GoogleFontApiItem = {
  family: string;
  subsets?: string[];
};

type GoogleFontsApiError = {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
};

export async function fetchGoogleFontCandidates() {
  const apiKey = getGoogleFontsApiKey();

  if (!apiKey || apiKey === "your_google_fonts_api_key_here") {
    throw new Error(".env に VITE_GOOGLE_FONTS_API_KEY が設定されていません。");
  }

  const response = await fetch(`https://www.googleapis.com/webfonts/v1/webfonts?key=${apiKey}&sort=popularity`);

  if (!response.ok) {
    const detail = await readGoogleFontsError(response);
    throw new Error(`Google Fonts の一覧を取得できませんでした。${detail}`);
  }

  const data = (await response.json()) as { items?: GoogleFontApiItem[] };
  const items = data.items ?? [];

  return items.flatMap((item) => {
    const subsets = item.subsets ?? [];
    const categories = getCategoriesFromSubsets(subsets);

    return categories.map((category) => toGoogleFontCandidate(item.family, category, "google-api"));
  });
}

export function toGoogleFontCandidate(name: string, category: FontCategory, origin: FontCandidate["origin"] = "google") {
  return {
    id: `google-${slugify(name)}-${category.toLowerCase()}`,
    name,
    family: name,
    source: "google",
    category,
    status: "unknown",
    origin,
    cssFamilies: [name]
  } satisfies FontCandidate;
}

function getGoogleFontsApiKey() {
  return import.meta.env.VITE_GOOGLE_FONTS_API_KEY?.trim();
}

function getCategoriesFromSubsets(subsets: string[]) {
  const categories: FontCategory[] = [];

  if (subsets.includes("japanese")) {
    categories.push("Japanese");
  }

  if (subsets.includes("latin") || subsets.includes("latin-ext")) {
    categories.push("Latin");
  }

  if (categories.length === 0) {
    categories.push("Other");
  }

  return categories;
}

async function readGoogleFontsError(response: Response) {
  try {
    const data = (await response.json()) as GoogleFontsApiError;
    const message = data.error?.message;
    const status = data.error?.status;
    const code = data.error?.code ?? response.status;

    if (message) {
      return `Googleからの応答: ${code} ${status ? `${status}: ` : ""}${message}`;
    }
  } catch {
    // Fall through to the generic status text.
  }

  return `HTTP ${response.status} ${response.statusText}`;
}

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
