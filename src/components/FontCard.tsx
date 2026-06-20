import type { LogoFont } from "../types";

type FontCardProps = {
  font: LogoFont;
  displayNumber: string;
  fontFamily: string;
  sampleText: string;
  fontSize: number;
  letterSpacing: number;
  fontWeight: number;
  textColor: string;
  backgroundColor: string;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
};

export function FontCard({
  font,
  displayNumber,
  fontFamily,
  sampleText,
  fontSize,
  letterSpacing,
  fontWeight,
  textColor,
  backgroundColor,
  isFavorite,
  onToggleFavorite
}: FontCardProps) {
  return (
    <article className="font-card" style={{ backgroundColor }}>
      <button
        className={`favorite-star ${isFavorite ? "is-favorite" : ""}`}
        type="button"
        aria-label={`${isFavorite ? "Remove" : "Add"} ${font.name || font.id} from favorites`}
        aria-pressed={isFavorite}
        onClick={() => onToggleFavorite(font.id)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="m12 3.4 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.7-5 2.7.9-5.6-4-3.9 5.6-.8L12 3.4Z"
            fill={isFavorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div
        className="font-sample"
        style={{
          color: textColor,
          fontFamily,
          fontSize: `clamp(28px, ${fontSize}px, 120px)`,
          fontWeight,
          letterSpacing: `${letterSpacing}em`
        }}
      >
        {sampleText}
      </div>

      <div className="font-card-label" style={{ color: textColor }}>
        <span className="font-card-number">{displayNumber}</span>
        <span className="font-card-name">{font.name || "Untitled Font"}</span>
      </div>
    </article>
  );
}
