import type { FontCategory, LogoFont, WeightOption } from "./types";

export const DEFAULT_TEXT = "moyaw";

export const INITIAL_FONTS: LogoFont[] = [
  { id: "01", name: "Helvetica", family: "Helvetica", source: "local" },
  { id: "02", name: "Futura", family: "Futura", source: "local" },
  { id: "03", name: "Garamond", family: "Garamond", source: "local" },
  { id: "04", name: "Inter", family: "Inter", source: "local" },
  { id: "05", name: "Cormorant Garamond", family: "Cormorant Garamond", source: "local" },
  { id: "06", name: "Avenir", family: "Avenir", source: "local" },
  { id: "07", name: "Bodoni 72", family: "Bodoni 72", source: "local" },
  { id: "08", name: "DIN Condensed", family: "DIN Condensed", source: "local" },
  { id: "09", name: "Noto Sans JP", family: "Noto Sans JP", source: "local" },
  { id: "10", name: "Times New Roman", family: "Times New Roman", source: "local" }
];

export type GoogleFontCategory = Extract<FontCategory, "Japanese" | "Latin">;

export type GoogleFontOption = {
  name: string;
  category: GoogleFontCategory;
};

export const GOOGLE_FONT_OPTIONS: GoogleFontOption[] = [
  { name: "Inter", category: "Latin" },
  { name: "Roboto", category: "Latin" },
  { name: "Open Sans", category: "Latin" },
  { name: "Lato", category: "Latin" },
  { name: "Montserrat", category: "Latin" },
  { name: "Poppins", category: "Latin" },
  { name: "IBM Plex Sans", category: "Latin" },
  { name: "Source Sans 3", category: "Latin" },
  { name: "Space Grotesk", category: "Latin" },
  { name: "Manrope", category: "Latin" },
  { name: "Work Sans", category: "Latin" },
  { name: "DM Sans", category: "Latin" },
  { name: "Plus Jakarta Sans", category: "Latin" },
  { name: "Outfit", category: "Latin" },
  { name: "Raleway", category: "Latin" },
  { name: "Oswald", category: "Latin" },
  { name: "Playfair Display", category: "Latin" },
  { name: "Libre Baskerville", category: "Latin" },
  { name: "EB Garamond", category: "Latin" },
  { name: "Cormorant Garamond", category: "Latin" },
  { name: "Bodoni Moda", category: "Latin" },
  { name: "Fraunces", category: "Latin" },
  { name: "Merriweather", category: "Latin" },
  { name: "Crimson Text", category: "Latin" },
  { name: "Noto Sans JP", category: "Japanese" },
  { name: "Noto Serif JP", category: "Japanese" },
  { name: "Zen Kaku Gothic New", category: "Japanese" },
  { name: "Zen Old Mincho", category: "Japanese" },
  { name: "BIZ UDPGothic", category: "Japanese" },
  { name: "BIZ UDPMincho", category: "Japanese" },
  { name: "M PLUS 1p", category: "Japanese" },
  { name: "Shippori Mincho", category: "Japanese" },
  { name: "Sawarabi Gothic", category: "Japanese" },
  { name: "Sawarabi Mincho", category: "Japanese" },
  { name: "Kosugi Maru", category: "Japanese" },
  { name: "Kaisei Decol", category: "Japanese" }
];

export const LOCAL_FONT_OPTIONS: GoogleFontOption[] = [
  { name: "Yu Gothic", category: "Japanese" },
  { name: "Yu Mincho", category: "Japanese" },
  { name: "Hiragino Sans", category: "Japanese" },
  { name: "Hiragino Kaku Gothic ProN", category: "Japanese" },
  { name: "Hiragino Mincho ProN", category: "Japanese" },
  { name: "Osaka", category: "Japanese" },
  { name: "Helvetica", category: "Latin" },
  { name: "Arial", category: "Latin" },
  { name: "Avenir", category: "Latin" },
  { name: "Futura", category: "Latin" },
  { name: "Garamond", category: "Latin" },
  { name: "Times New Roman", category: "Latin" }
];

export const WEIGHT_OPTIONS: WeightOption[] = [
  { value: 300, label: "Light" },
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 600, label: "SemiBold" },
  { value: 700, label: "Bold" },
  { value: 800, label: "ExtraBold" },
  { value: 900, label: "Black" }
];
