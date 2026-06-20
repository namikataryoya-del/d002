import type { ThemeMode, ViewMode } from "../types";

type HeaderProps = {
  viewMode: ViewMode;
  themeMode: ThemeMode;
  previewMode: boolean;
  onViewModeChange: (viewMode: ViewMode) => void;
  onThemeModeChange: (themeMode: ThemeMode) => void;
};

export function Header({
  viewMode,
  themeMode,
  previewMode,
  onViewModeChange,
  onThemeModeChange
}: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand-title">d002</div>
      <div className="header-actions">
        {!previewMode && (
          <nav className="top-actions" aria-label="画面切り替え">
            <button
              className={`nav-button ${viewMode === "preview" ? "is-active" : ""}`}
              type="button"
              onClick={() => onViewModeChange("preview")}
            >
              プレビュー
            </button>
            <button
              className={`nav-button ${viewMode === "fonts" ? "is-active" : ""}`}
              type="button"
              onClick={() => onViewModeChange("fonts")}
            >
              フォント
            </button>
            <button
              className="theme-switch"
              type="button"
              aria-pressed={themeMode === "dark"}
              onClick={() => onThemeModeChange(themeMode === "light" ? "dark" : "light")}
            >
              {themeMode === "light" ? "Dark" : "Light"}
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}
