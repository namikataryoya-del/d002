import type { LogoFont } from "../types";
import { getFontFamily } from "../utils/fontFamily";
import { FontCard } from "./FontCard";

type PreviewGridProps = {
  fonts: LogoFont[];
  sampleText: string;
  fontSize: number;
  letterSpacing: number;
  fontWeight: number;
  textColor: string;
  backgroundColor: string;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
};

export function PreviewGrid({
  fonts,
  sampleText,
  fontSize,
  letterSpacing,
  fontWeight,
  textColor,
  backgroundColor,
  favorites,
  onToggleFavorite
}: PreviewGridProps) {
  if (fonts.length === 0) {
    return (
      <main className="preview-area">
        <p className="empty-preview">No favorite fonts yet.</p>
      </main>
    );
  }

  return (
    <main className="preview-area" aria-label="Font previews">
      <div className="preview-grid">
        {fonts.map((font, index) => (
          <FontCard
            key={font.id}
            font={font}
            displayNumber={String(index + 1).padStart(2, "0")}
            fontFamily={getFontFamily(font.family || font.name)}
            sampleText={sampleText}
            fontSize={fontSize}
            letterSpacing={letterSpacing}
            fontWeight={fontWeight}
            textColor={textColor}
            backgroundColor={backgroundColor}
            isFavorite={favorites.includes(font.id)}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
    </main>
  );
}
