import { useEffect, useMemo, useState } from "react";
import { GOOGLE_FONT_OPTIONS, LOCAL_FONT_OPTIONS } from "../data";
import type { FontCandidate, FontCategory, FontLibraryItem, FontSource, LogoFont } from "../types";
import { fetchGoogleFontCandidates, hasGoogleFontsApiKey, loadGoogleFont, toGoogleFontCandidate } from "../utils/googleFonts";

type FontManagementPageProps = {
  fonts: FontLibraryItem[];
  comparisonFonts: LogoFont[];
  comparisonCount: number;
  onFontsLoaded: (fonts: FontLibraryItem[]) => void;
  onSelectFont: (font: FontLibraryItem) => void;
};

type CategoryFilter = "all" | FontCategory;
type SourceFilter = "all" | FontSource;
type SortMode = "recommended" | "name";
type LocalFontWindow = Window & {
  queryLocalFonts?: () => Promise<Array<{ family: string }>>;
};

const MAX_VISIBLE_FONTS = 100;

export function FontManagementPage({
  fonts,
  comparisonFonts,
  comparisonCount,
  onFontsLoaded,
  onSelectFont
}: FontManagementPageProps) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");
  const [sortMode, setSortMode] = useState<SortMode>("recommended");
  const [localStatus, setLocalStatus] = useState("");
  const [googleStatus, setGoogleStatus] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [verifiedIds, setVerifiedIds] = useState<Set<string>>(() => new Set());

  const apiKeyReady = hasGoogleFontsApiKey();

  const filteredFonts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const nextFonts = fonts.filter((font) => {
      const fontCategory = font.category ?? "Other";
      const matchesQuery =
        !normalizedQuery ||
        font.name.toLowerCase().includes(normalizedQuery) ||
        font.family.toLowerCase().includes(normalizedQuery);
      const matchesCategory = categoryFilter === "all" || fontCategory === categoryFilter;
      const matchesSource = sourceFilter === "all" || font.source === sourceFilter;

      return matchesQuery && matchesCategory && matchesSource;
    });

    if (sortMode === "name") {
      return [...nextFonts].sort((a, b) => a.name.localeCompare(b.name));
    }

    return nextFonts;
  }, [categoryFilter, fonts, query, sortMode, sourceFilter]);

  const visibleFonts = filteredFonts.slice(0, MAX_VISIBLE_FONTS);

  useEffect(() => {
    visibleFonts
      .filter((font) => font.source === "google")
      .slice(0, 24)
      .forEach((font) => loadGoogleFont(font.family));
  }, [visibleFonts]);

  async function handleLoadLocalFonts() {
    const localWindow = window as LocalFontWindow;

    if (!window.isSecureContext) {
      onFontsLoaded(getFallbackLocalFonts());
      setLocalStatus("ローカルフォントの自動取得には安全な接続が必要です。localhostまたはHTTPSで開いてください。代表的なLocal候補を表示しました。");
      return;
    }

    if (!localWindow.queryLocalFonts) {
      onFontsLoaded(getFallbackLocalFonts());
      setLocalStatus(
        "このブラウザではローカルフォントの自動取得に対応していない可能性があります。Chrome / EdgeでこのURLを開くと取得できる場合があります。代表的なLocal候補を表示しました。"
      );
      return;
    }

    try {
      setLocalStatus("ローカルフォントを確認しています...");
      const localFonts = await localWindow.queryLocalFonts();
      const uniqueNames = Array.from(new Set(localFonts.map((font) => font.family).filter(Boolean)));

      if (uniqueNames.length === 0) {
        onFontsLoaded(getFallbackLocalFonts());
        setLocalStatus(
          "ローカルフォント一覧が0件でした。このブラウザ環境では端末フォント一覧を取得できない可能性があります。代表的なLocal候補を表示しました。"
        );
        return;
      }

      const detectedFonts = uniqueNames.map((name) =>
        createFontCandidate({
          name,
          source: "local",
          origin: "detected",
          status: "available"
        })
      );

      onFontsLoaded(detectedFonts);
      setLocalStatus(`${uniqueNames.length}件のローカルフォントを追加しました。`);
    } catch {
      onFontsLoaded(getFallbackLocalFonts());
      setLocalStatus("ローカルフォントの読み込みがキャンセル、またはブロックされました。代表的なLocal候補を表示しました。フォント名の手入力も使えます。");
    }
  }

  async function handleLoadGoogleFonts() {
    try {
      setIsGoogleLoading(true);
      setGoogleStatus(apiKeyReady ? "Google Fonts APIから一覧を読み込んでいます..." : "Google Fonts APIキーが未設定です。内蔵のGoogle Fonts候補を読み込みます。");

      const googleFonts = apiKeyReady
        ? await fetchGoogleFontCandidates()
        : GOOGLE_FONT_OPTIONS.map((font) => toGoogleFontCandidate(font.name, font.category));

      googleFonts.slice(0, 36).forEach((font) => loadGoogleFont(font.family));
      onFontsLoaded(googleFonts);
      setGoogleStatus(
        apiKeyReady
          ? `${googleFonts.length}件のGoogle Fonts候補を読み込みました。`
          : "Google Fonts APIキーが未設定です。ローカルでは .env に、Cloudflare Pagesでは環境変数に VITE_GOOGLE_FONTS_API_KEY を設定してください。"
      );
    } catch (error) {
      const fallbackFonts = GOOGLE_FONT_OPTIONS.map((font) => toGoogleFontCandidate(font.name, font.category));
      fallbackFonts.slice(0, 24).forEach((font) => loadGoogleFont(font.family));
      onFontsLoaded(fallbackFonts);
      setGoogleStatus(
        error instanceof Error
          ? `${error.message} プリセット候補を表示します。`
          : "Google Fonts APIから取得できませんでした。プリセット候補を表示します。"
      );
    } finally {
      setIsGoogleLoading(false);
    }
  }

  async function handleVerifyDisplay() {
    const nextVerifiedIds = new Set(verifiedIds);

    await Promise.all(
      visibleFonts.map(async (font) => {
        if (font.source === "google") {
          loadGoogleFont(font.family);
        }

        if (font.status === "available") {
          nextVerifiedIds.add(font.id);
          return;
        }

        try {
          const family = JSON.stringify(font.family);
          if (font.source === "google") {
            await document.fonts.load(`16px ${family}`);
          }

          if (document.fonts.check(`16px ${family}`)) {
            nextVerifiedIds.add(font.id);
          }
        } catch {
          // Display verification is supplemental; failed checks should not interrupt the app.
        }
      })
    );

    setVerifiedIds(nextVerifiedIds);
  }

  return (
    <main className="font-management-page" aria-label="フォント管理">
      <section className="font-load-box">
        <div>
          <h2>ローカルフォントを読み込む</h2>
          <p>
            このボタンを押すと、ブラウザからフォント一覧へのアクセス許可が求められます。許可すると、この端末に入っているフォントを一覧に追加できます。
          </p>
          {localStatus && <p className="font-load-status">{localStatus}</p>}
        </div>
        <button className="primary-button" type="button" onClick={handleLoadLocalFonts}>
          ローカルフォントの使用を許可する
        </button>
      </section>

      <section className="font-load-box">
        <div>
          <h2>Google Fontsを読み込む</h2>
          <p>Google Fonts APIから、日本語と欧文の候補を一覧に追加します。数が多いため、画面には絞り込みながら表示します。</p>
          <p className="font-load-status">
            {apiKeyReady ? "APIキー設定済み" : "Google Fonts APIキー未設定"}
          </p>
          {googleStatus && <p className="font-load-status">{googleStatus}</p>}
        </div>
        <button className="primary-button" type="button" disabled={isGoogleLoading} onClick={handleLoadGoogleFonts}>
          {isGoogleLoading ? "読み込み中..." : "Google Fontsを読み込む"}
        </button>
      </section>

      <p className="library-note">
        この環境での表示状態を確認しています。端末やブラウザによって、同じフォント名でも見え方が変わる場合があります。
      </p>

      <div className="library-controls" aria-label="フォント一覧の操作">
        <input
          className="library-search"
          value={query}
          placeholder="フォント名で検索"
          spellCheck={false}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value as CategoryFilter)}>
          <option value="all">すべて</option>
          <option value="Japanese">Japanese</option>
          <option value="Latin">Latin</option>
          <option value="Other">Other</option>
        </select>
        <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value as SourceFilter)}>
          <option value="all">すべて</option>
          <option value="local">Local</option>
          <option value="google">Google</option>
        </select>
        <select value={sortMode} onChange={(event) => setSortMode(event.target.value as SortMode)}>
          <option value="recommended">標準順</option>
          <option value="name">名前順</option>
        </select>
        <button className="secondary-button" type="button" onClick={handleVerifyDisplay}>
          表示を確認
        </button>
      </div>

      <div className="font-library-meta">
        <span>
          {filteredFonts.length} fonts{filteredFonts.length > MAX_VISIBLE_FONTS ? ` / ${MAX_VISIBLE_FONTS} shown` : ""}
        </span>
        <span>{comparisonCount}/20 comparison list</span>
      </div>

      <div className="library-font-grid">
        {visibleFonts.map((font) => {
          const isAdded = comparisonFonts.some((comparisonFont) => isSameFont(comparisonFont, font));
          const canAdd = comparisonCount < 20 && !isAdded;

          return (
            <article
              className="library-font-card"
              key={font.id}
              onMouseEnter={() => {
                if (font.source === "google") loadGoogleFont(font.family);
              }}
              onFocus={() => {
                if (font.source === "google") loadGoogleFont(font.family);
              }}
            >
              <span className="library-font-name">{font.name}</span>
              <span className="library-font-sample" style={{ fontFamily: `"${font.family}", "Yu Gothic", sans-serif` }}>
                {(font.category ?? "Other") === "Japanese" ? "静かなデザイン" : "Good design"}
              </span>
              <span className="library-font-card-meta">
                <span>{font.category ?? "Other"}</span>
                <span>{font.source === "google" ? "Google" : "Local"}</span>
                <span>{getStatusLabel(font, verifiedIds.has(font.id))}</span>
              </span>
              <span className="library-font-candidate">表示候補: {font.cssFamilies?.[0] ?? font.family}</span>
              <button className="library-add-button" type="button" disabled={!canAdd} onClick={() => onSelectFont(font)}>
                {isAdded ? "追加済み" : comparisonCount >= 20 ? "上限です" : "比較に追加"}
              </button>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function createFontCandidate({
  name,
  source,
  origin,
  status
}: {
  name: string;
  source: FontSource;
  origin: FontCandidate["origin"];
  status: FontCandidate["status"];
}): FontCandidate {
  return {
    id: `${source}-${slugify(name)}-${origin ?? "manual"}`,
    name,
    family: name,
    source,
    category: guessFontCategory(name),
    status,
    origin,
    cssFamilies: [name]
  };
}

function getFallbackLocalFonts() {
  return LOCAL_FONT_OPTIONS.map((font) =>
    createFontCandidate({
      name: font.name,
      source: "local",
      origin: "preset",
      status: "unknown"
    })
  );
}

function guessFontCategory(name: string): FontCategory {
  const normalizedName = name.toLowerCase();
  const japaneseHints = ["jp", "japanese", "cjk", "gothic", "mincho", "hiragino", "yu ", "yugothic", "kosugi", "sawarabi"];

  if (japaneseHints.some((hint) => normalizedName.includes(hint))) return "Japanese";
  if (/^[\u0000-\u007f\s-]+$/.test(name)) return "Latin";
  return "Other";
}

function getStatusLabel(font: FontLibraryItem, verified: boolean) {
  if (font.status === "available" || verified) return "表示可";
  if (font.status === "unavailable") return "表示不可";
  return "未確認";
}

function isSameFont(font: Pick<LogoFont, "family" | "source">, candidate: Pick<FontLibraryItem, "family" | "source">) {
  return font.source === candidate.source && font.family.trim().toLowerCase() === candidate.family.trim().toLowerCase();
}

function slugify(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}
