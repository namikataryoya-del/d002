import { useEffect, useMemo, useState } from "react";
import { GOOGLE_FONT_OPTIONS, type GoogleFontCategory } from "../data";
import type { FontSource, LogoFont } from "../types";
import { loadGoogleFont } from "../utils/googleFonts";

type FontListEditorProps = {
  fonts: LogoFont[];
  source: FontSource;
  onFontNameChange: (id: string, name: string) => void;
  onAddFont: (name: string) => void;
  onDeleteFont: (id: string) => void;
  onReorderFont: (draggedId: string, targetId: string, position: "before" | "after") => void;
};

type DropTarget = {
  id: string;
  position: "before" | "after";
};

type GoogleCategoryFilter = "all" | GoogleFontCategory;

export function FontListEditor({
  fonts,
  source,
  onFontNameChange,
  onAddFont,
  onDeleteFont,
  onReorderFont
}: FontListEditorProps) {
  const [newFontName, setNewFontName] = useState("");
  const [googleFontQuery, setGoogleFontQuery] = useState("");
  const [googleCategoryFilter, setGoogleCategoryFilter] = useState<GoogleCategoryFilter>("all");
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const addedGoogleFonts = useMemo(
    () => new Set(fonts.filter((font) => font.source === "google").map((font) => font.name.trim().toLowerCase())),
    [fonts]
  );
  const visibleGoogleFonts = useMemo(() => {
    const normalizedQuery = googleFontQuery.trim().toLowerCase();

    return GOOGLE_FONT_OPTIONS.filter((font) => {
      const matchesQuery = !normalizedQuery || font.name.toLowerCase().includes(normalizedQuery);
      const matchesCategory = googleCategoryFilter === "all" || font.category === googleCategoryFilter;
      return matchesQuery && matchesCategory;
    });
  }, [googleCategoryFilter, googleFontQuery]);

  useEffect(() => {
    if (source !== "google") return;
    visibleGoogleFonts.slice(0, 24).forEach((font) => loadGoogleFont(font.name));
  }, [source, visibleGoogleFonts]);

  function handleDragOver(event: React.DragEvent<HTMLDivElement>, targetId: string) {
    event.preventDefault();

    const bounds = event.currentTarget.getBoundingClientRect();
    const position = event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";
    setDropTarget({ id: targetId, position });
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>, targetId: string) {
    event.preventDefault();

    const draggedId = event.dataTransfer.getData("text/plain") || draggingId;
    const bounds = event.currentTarget.getBoundingClientRect();
    const position = event.clientY < bounds.top + bounds.height / 2 ? "before" : "after";

    if (draggedId) {
      onReorderFont(draggedId, targetId, position);
    }

    setDraggingId(null);
    setDropTarget(null);
  }

  function findDropTarget(clientX: number, clientY: number) {
    const row = document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>(".font-list-row[data-font-id]");
    if (!row) return null;

    const bounds = row.getBoundingClientRect();
    const position: DropTarget["position"] = clientY < bounds.top + bounds.height / 2 ? "before" : "after";
    return { id: row.dataset.fontId ?? "", position };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLSpanElement>) {
    if (!draggingId) return;

    const target = findDropTarget(event.clientX, event.clientY);
    if (target?.id) {
      setDropTarget(target);
    }
  }

  function handlePointerUp(event: React.PointerEvent<HTMLSpanElement>) {
    if (!draggingId) return;

    const target = findDropTarget(event.clientX, event.clientY);
    if (target?.id) {
      onReorderFont(draggingId, target.id, target.position);
    }

    event.currentTarget.releasePointerCapture(event.pointerId);
    setDraggingId(null);
    setDropTarget(null);
  }

  return (
    <div className="font-list-editor">
      <div className="font-list-heading">
        <span>FONTS ({fonts.length})</span>
        <span className="font-list-action">
          Reorder
          <span className="mini-handle" aria-hidden="true" />
        </span>
      </div>
      <form
        className="font-add-row"
        onSubmit={(event) => {
          event.preventDefault();
          onAddFont(newFontName);
          setNewFontName("");
        }}
      >
        <input
          aria-label="Add font name"
          value={newFontName}
          placeholder={`Add ${source === "google" ? "Google" : "Local"} font`}
          spellCheck={false}
          maxLength={80}
          onChange={(event) => setNewFontName(event.target.value)}
        />
        <span className="font-source-pill">{formatSource(source)}</span>
        <button type="submit" disabled={!newFontName.trim() || fonts.length >= 20}>
          Add
        </button>
      </form>
      {source === "google" && (
        <section className="google-font-library" aria-label="Google Fonts list">
          <div className="google-font-library-head">
            <span>GOOGLE FONTS</span>
            <span>{visibleGoogleFonts.length}</span>
          </div>
          <div className="google-font-library-controls">
            <input
              className="google-font-search"
              aria-label="Search Google Fonts"
              value={googleFontQuery}
              placeholder="Search Google Fonts"
              spellCheck={false}
              onChange={(event) => setGoogleFontQuery(event.target.value)}
            />
            <select
              className="google-font-category"
              aria-label="Google Font category"
              value={googleCategoryFilter}
              onChange={(event) => setGoogleCategoryFilter(event.target.value as GoogleCategoryFilter)}
            >
              <option value="all">All</option>
              <option value="Latin">Latin</option>
              <option value="Japanese">Japanese</option>
            </select>
          </div>
          <div className="google-font-grid">
            {visibleGoogleFonts.map((font) => {
              const isAdded = addedGoogleFonts.has(font.name.toLowerCase());
              const disabled = fonts.length >= 20 || isAdded;
              const sampleText = font.category === "Japanese" ? "静かなロゴ" : "moyaw";

              return (
                <button
                  className={`google-font-card ${isAdded ? "is-added" : ""}`}
                  key={`${font.category}-${font.name}`}
                  type="button"
                  disabled={disabled}
                  onMouseEnter={() => loadGoogleFont(font.name)}
                  onFocus={() => loadGoogleFont(font.name)}
                  onClick={() => onAddFont(font.name)}
                >
                  <span className="google-font-card-name">{font.name}</span>
                  <span className="google-font-card-sample" style={{ fontFamily: `"${font.name}", system-ui, sans-serif` }}>
                    {sampleText}
                  </span>
                  <span className="google-font-card-meta">
                    <span>{font.category}</span>
                    <span>{isAdded ? "Added" : "Add"}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}
      <div className="font-list" role="list" aria-label="Font list">
        {fonts.map((font, index) => (
          <div
            className={[
              "font-list-row",
              draggingId === font.id ? "is-dragging" : "",
              dropTarget?.id === font.id ? `is-drop-${dropTarget.position}` : ""
            ]
              .filter(Boolean)
              .join(" ")}
            key={font.id}
            role="listitem"
            data-font-id={font.id}
            draggable
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", font.id);
              setDraggingId(font.id);
            }}
            onDragOver={(event) => handleDragOver(event, font.id)}
            onDragLeave={() => setDropTarget(null)}
            onDrop={(event) => handleDrop(event, font.id)}
            onDragEnd={() => {
              setDraggingId(null);
              setDropTarget(null);
            }}
          >
            <span className="font-row-id">{formatDisplayNumber(index)}</span>
            <input
              aria-label={`Font ${formatDisplayNumber(index)}`}
              value={font.name}
              draggable={false}
              spellCheck={false}
              onChange={(event) => onFontNameChange(font.id, event.target.value)}
            />
            <span className="font-source-pill">{formatSource(font.source)}</span>
            <button
              className="font-delete-button"
              type="button"
              aria-label={`Delete ${font.name || formatDisplayNumber(index)}`}
              onClick={() => onDeleteFont(font.id)}
            >
              ×
            </button>
            <span
              className="drag-handle"
              aria-label={`Drag ${font.name || formatDisplayNumber(index)}`}
              onPointerDown={(event) => {
                event.preventDefault();
                event.currentTarget.setPointerCapture(event.pointerId);
                setDraggingId(font.id);
                setDropTarget({ id: font.id, position: "after" });
              }}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => {
                setDraggingId(null);
                setDropTarget(null);
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function formatDisplayNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

function formatSource(source: FontSource) {
  return source === "google" ? "Google" : "Local";
}
