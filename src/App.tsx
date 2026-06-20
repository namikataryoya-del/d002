import { useEffect, useMemo, useState } from "react";
import { DEFAULT_TEXT, GOOGLE_FONT_OPTIONS, INITIAL_FONTS } from "./data";
import { FontManagementPage } from "./components/FontManagementPage";
import { Header } from "./components/Header";
import { PreviewGrid } from "./components/PreviewGrid";
import { Sidebar } from "./components/Sidebar";
import type { CaseMode, FontCategory, FontLibraryItem, FontSource, LogoFont, ThemeMode, ViewMode } from "./types";
import { applyCase } from "./utils/fontFamily";
import { loadGoogleFont, toGoogleFontCandidate } from "./utils/googleFonts";

const INITIAL_FAVORITES = ["01", "04", "07"];
const INITIAL_LIBRARY_FONTS: FontLibraryItem[] = [
  ...INITIAL_FONTS.map((font): FontLibraryItem => ({
    id: `preset-${font.id}`,
    name: font.name,
    family: font.family,
    source: font.source,
    category: guessFontCategory(font.name),
    status: "unknown",
    origin: "preset",
    cssFamilies: [font.family]
  })),
  ...GOOGLE_FONT_OPTIONS.map((font): FontLibraryItem => toGoogleFontCandidate(font.name, font.category))
];

export default function App() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const [source, setSource] = useState<FontSource>("local");
  const [fontSize, setFontSize] = useState(54);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [fontWeight, setFontWeight] = useState(400);
  const [caseMode, setCaseMode] = useState<CaseMode>("normal");
  const [textColor, setTextColor] = useState("#111111");
  const [backgroundColor, setBackgroundColor] = useState("#FAFAF8");
  const [fonts, setFonts] = useState<LogoFont[]>(INITIAL_FONTS);
  const [favorites, setFavorites] = useState<string[]>(INITIAL_FAVORITES);
  const [favoritesOnly] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("preview");
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [libraryFonts, setLibraryFonts] = useState<FontLibraryItem[]>(() => mergeLibraryFonts([], INITIAL_LIBRARY_FONTS));

  useEffect(() => {
    fonts.forEach((font) => {
      if (font.source === "google") {
        loadGoogleFont(font.name);
      }
    });
  }, [fonts]);

  useEffect(() => {
    document.title = "d002";
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
  }, [themeMode]);

  const sampleText = useMemo(() => {
    const resolvedText = text.trim().length > 0 ? text : DEFAULT_TEXT;
    return applyCase(resolvedText, caseMode);
  }, [caseMode, text]);

  const visibleFonts = favoritesOnly ? fonts.filter((font) => favorites.includes(font.id)) : fonts;

  function handleFontNameChange(id: string, name: string) {
    setFonts((currentFonts) => currentFonts.map((font) => (font.id === id ? { ...font, name, family: name } : font)));
  }

  function handleAddFont(name: string) {
    const trimmedName = name.trim();

    if (!trimmedName) return;

    setFonts((currentFonts) => {
      if (currentFonts.length >= 20) return currentFonts;
      if (currentFonts.some((font) => isSameFont(font, { family: trimmedName, source }))) return currentFonts;

      return [
        ...currentFonts,
        {
          id: `font-${Date.now().toString(36)}-${currentFonts.length}`,
          name: trimmedName,
          family: trimmedName,
          source
        }
      ];
    });

    if (source === "google") {
      loadGoogleFont(trimmedName);
    }
  }

  function handleAddLibraryFont(font: FontLibraryItem) {
    const trimmedName = font.name.trim();

    if (!trimmedName) return;

    setFonts((currentFonts) => {
      if (currentFonts.length >= 20) return currentFonts;
      if (currentFonts.some((currentFont) => isSameFont(currentFont, font))) return currentFonts;

      return [
        ...currentFonts,
        {
          id: `font-${Date.now().toString(36)}-${currentFonts.length}`,
          name: trimmedName,
          family: font.family || trimmedName,
          source: font.source
        }
      ];
    });

    if (font.source === "google") {
      loadGoogleFont(trimmedName);
    }

    setViewMode("preview");
  }

  function handleLibraryFontsLoaded(nextFonts: FontLibraryItem[]) {
    setLibraryFonts((currentFonts) => mergeLibraryFonts(currentFonts, nextFonts));
  }

  function handleDeleteFont(id: string) {
    setFonts((currentFonts) => currentFonts.filter((font) => font.id !== id));
    setFavorites((currentFavorites) => currentFavorites.filter((favoriteId) => favoriteId !== id));
  }

  function handleReorderFont(draggedId: string, targetId: string, position: "before" | "after") {
    setFonts((currentFonts) => {
      const draggedIndex = currentFonts.findIndex((font) => font.id === draggedId);
      const targetIndex = currentFonts.findIndex((font) => font.id === targetId);

      if (draggedIndex < 0 || targetIndex < 0 || draggedIndex === targetIndex) {
        return currentFonts;
      }

      const nextFonts = [...currentFonts];
      const [draggedFont] = nextFonts.splice(draggedIndex, 1);
      const targetOffset = position === "after" ? 1 : 0;
      const adjustedTargetIndex = draggedIndex < targetIndex ? targetIndex - 1 : targetIndex;

      nextFonts.splice(adjustedTargetIndex + targetOffset, 0, draggedFont);
      return nextFonts;
    });
  }

  function handleToggleFavorite(id: string) {
    setFavorites((currentFavorites) =>
      currentFavorites.includes(id)
        ? currentFavorites.filter((favoriteId) => favoriteId !== id)
        : [...currentFavorites, id]
    );
  }

  return (
    <div className={`app-shell ${previewMode ? "is-preview-mode" : ""} view-${viewMode}`}>
      <Header
        viewMode={viewMode}
        themeMode={themeMode}
        previewMode={previewMode}
        onViewModeChange={(nextViewMode) => {
          setViewMode(nextViewMode);
          if (nextViewMode === "fonts") {
            setPreviewMode(false);
          }
        }}
        onThemeModeChange={setThemeMode}
      />

      {viewMode === "preview" ? (
        <div className="workspace">
          {!previewMode && (
            <Sidebar
              text={text}
              source={source}
              fontSize={fontSize}
              letterSpacing={letterSpacing}
              fontWeight={fontWeight}
              caseMode={caseMode}
              textColor={textColor}
              backgroundColor={backgroundColor}
              fonts={fonts}
              onTextChange={setText}
              onSourceChange={setSource}
              onFontSizeChange={setFontSize}
              onLetterSpacingChange={setLetterSpacing}
              onFontWeightChange={setFontWeight}
              onCaseModeChange={setCaseMode}
              onTextColorChange={setTextColor}
              onBackgroundColorChange={setBackgroundColor}
              onFontNameChange={handleFontNameChange}
              onAddFont={handleAddFont}
              onDeleteFont={handleDeleteFont}
              onReorderFont={handleReorderFont}
            />
          )}

          <PreviewGrid
            fonts={visibleFonts}
            sampleText={sampleText}
            fontSize={fontSize}
            letterSpacing={letterSpacing}
            fontWeight={fontWeight}
            textColor={textColor}
            backgroundColor={backgroundColor}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        </div>
      ) : (
        <FontManagementPage
          fonts={libraryFonts}
          comparisonFonts={fonts}
          comparisonCount={fonts.length}
          onFontsLoaded={handleLibraryFontsLoaded}
          onSelectFont={handleAddLibraryFont}
        />
      )}
    </div>
  );
}

function mergeLibraryFonts(currentFonts: FontLibraryItem[], nextFonts: FontLibraryItem[]) {
  const mergedFonts = [...currentFonts];
  const knownKeys = new Set(currentFonts.map(getLibraryFontKey));

  nextFonts.forEach((font) => {
    const key = getLibraryFontKey(font);
    if (!knownKeys.has(key)) {
      mergedFonts.push(font);
      knownKeys.add(key);
    }
  });

  return mergedFonts;
}

function getLibraryFontKey(font: FontLibraryItem) {
  return `${font.source}:${font.category ?? "Other"}:${(font.family || font.name).trim().toLowerCase()}`;
}

function isSameFont(font: Pick<LogoFont, "family" | "source">, candidate: Pick<FontLibraryItem, "family" | "source">) {
  return font.source === candidate.source && font.family.trim().toLowerCase() === candidate.family.trim().toLowerCase();
}

function guessFontCategory(name: string): FontCategory {
  const normalizedName = name.toLowerCase();
  const japaneseHints = ["jp", "japanese", "gothic", "mincho", "hiragino", "yu ", "yugothic", "noto sans cjk"];

  return japaneseHints.some((hint) => normalizedName.includes(hint)) ? "Japanese" : "Latin";
}
