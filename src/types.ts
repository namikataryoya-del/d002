export type FontSource = "local" | "google";
export type CaseMode = "normal" | "upper" | "lower";
export type ViewMode = "preview" | "fonts";
export type ThemeMode = "light" | "dark";
export type FontCategory = "Japanese" | "Latin" | "Other";
export type FontOrigin = "preset" | "detected" | "google" | "google-api" | "manual";
export type FontStatus = "available" | "unavailable" | "unknown";

export type LogoFont = {
  id: string;
  name: string;
  family: string;
  source: FontSource;
};

export type WeightOption = {
  value: number;
  label: string;
};

export type FontCandidate = {
  id: string;
  name: string;
  family: string;
  source: FontSource;
  category?: FontCategory;
  status?: FontStatus;
  origin?: FontOrigin;
  cssFamilies?: string[];
};

export type FontLibraryItem = FontCandidate;
