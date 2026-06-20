import type { CaseMode, FontSource, LogoFont } from "../types";
import { WEIGHT_OPTIONS } from "../data";
import { FontListEditor } from "./FontListEditor";
import { FontSourceToggle } from "./FontSourceToggle";
import { SegmentedControl } from "./SegmentedControl";

type SidebarProps = {
  text: string;
  source: FontSource;
  fontSize: number;
  letterSpacing: number;
  fontWeight: number;
  caseMode: CaseMode;
  textColor: string;
  backgroundColor: string;
  fonts: LogoFont[];
  onTextChange: (value: string) => void;
  onSourceChange: (value: FontSource) => void;
  onFontSizeChange: (value: number) => void;
  onLetterSpacingChange: (value: number) => void;
  onFontWeightChange: (value: number) => void;
  onCaseModeChange: (value: CaseMode) => void;
  onTextColorChange: (value: string) => void;
  onBackgroundColorChange: (value: string) => void;
  onFontNameChange: (id: string, name: string) => void;
  onAddFont: (name: string) => void;
  onDeleteFont: (id: string) => void;
  onReorderFont: (draggedId: string, targetId: string, position: "before" | "after") => void;
};

export function Sidebar({
  text,
  source,
  fontSize,
  letterSpacing,
  fontWeight,
  caseMode,
  textColor,
  backgroundColor,
  fonts,
  onTextChange,
  onSourceChange,
  onFontSizeChange,
  onLetterSpacingChange,
  onFontWeightChange,
  onCaseModeChange,
  onTextColorChange,
  onBackgroundColorChange,
  onFontNameChange,
  onAddFont,
  onDeleteFont,
  onReorderFont
}: SidebarProps) {
  const selectedWeight = WEIGHT_OPTIONS.find((option) => option.value === fontWeight)?.label ?? `${fontWeight}`;

  return (
    <aside className="sidebar" aria-label="Logo font controls">
      <ControlGroup label="TEXT">
        <input
          className="text-input"
          aria-label="Logo text"
          value={text}
          placeholder="moyaw"
          spellCheck={false}
          onChange={(event) => onTextChange(event.target.value)}
        />
      </ControlGroup>

      <details className="mobile-section controls-section" open>
        <summary>Controls</summary>
        <div className="mobile-section-body controls-grid">
          <ControlGroup label="FONT SOURCE">
            <FontSourceToggle value={source} onChange={onSourceChange} />
          </ControlGroup>

          <RangeControl
            label="FONT SIZE"
            valueLabel={`${fontSize} px`}
            min={32}
            max={120}
            step={1}
            value={fontSize}
            onChange={onFontSizeChange}
          />

          <RangeControl
            label="LETTER SPACING"
            valueLabel={formatLetterSpacing(letterSpacing)}
            min={-0.08}
            max={0.2}
            step={0.01}
            value={letterSpacing}
            onChange={onLetterSpacingChange}
          />

          <ControlGroup label="WEIGHT" value={selectedWeight}>
            <select
              aria-label="Font weight"
              value={fontWeight}
              onChange={(event) => onFontWeightChange(Number(event.target.value))}
            >
              {WEIGHT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </ControlGroup>

          <ControlGroup label="CASE">
            <SegmentedControl<CaseMode>
              ariaLabel="Case"
              value={caseMode}
              onChange={onCaseModeChange}
              options={[
                { value: "normal", label: "Aa" },
                { value: "upper", label: "AA" },
                { value: "lower", label: "aa" }
              ]}
            />
          </ControlGroup>

          <ControlGroup label="TEXT COLOR">
            <ColorInput value={textColor} onChange={onTextColorChange} ariaLabel="Text color" />
          </ControlGroup>

          <ControlGroup label="BACKGROUND COLOR">
            <ColorInput value={backgroundColor} onChange={onBackgroundColorChange} ariaLabel="Background color" />
          </ControlGroup>
        </div>
      </details>

      <details className="mobile-section fonts-section" open>
        <summary>Fonts</summary>
        <div className="mobile-section-body">
          <FontListEditor
            fonts={fonts}
            source={source}
            onFontNameChange={onFontNameChange}
            onAddFont={onAddFont}
            onDeleteFont={onDeleteFont}
            onReorderFont={onReorderFont}
          />
        </div>
      </details>
    </aside>
  );
}

type ControlGroupProps = {
  label: string;
  value?: string;
  children: React.ReactNode;
};

function ControlGroup({ label, value, children }: ControlGroupProps) {
  return (
    <div className="control-group">
      <div className="control-label-row">
        <label className="control-label">{label}</label>
        {value && <span className="control-value">{value}</span>}
      </div>
      {children}
    </div>
  );
}

type RangeControlProps = {
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
};

function RangeControl({ label, valueLabel, min, max, step, value, onChange }: RangeControlProps) {
  return (
    <ControlGroup label={label} value={valueLabel}>
      <input
        className="range-input"
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </ControlGroup>
  );
}

type ColorInputProps = {
  value: string;
  ariaLabel: string;
  onChange: (value: string) => void;
};

function ColorInput({ value, ariaLabel, onChange }: ColorInputProps) {
  return (
    <label className="color-input">
      <input type="color" value={value} aria-label={ariaLabel} onChange={(event) => onChange(event.target.value)} />
      <span>{value.toUpperCase()}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

function formatLetterSpacing(value: number) {
  if (value === 0) return "0";
  return `${value.toFixed(2)} em`;
}
