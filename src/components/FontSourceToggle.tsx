import type { FontSource } from "../types";
import { SegmentedControl } from "./SegmentedControl";

type FontSourceToggleProps = {
  value: FontSource;
  onChange: (value: FontSource) => void;
};

export function FontSourceToggle({ value, onChange }: FontSourceToggleProps) {
  return (
    <SegmentedControl
      ariaLabel="Font source"
      value={value}
      onChange={onChange}
      options={[
        { value: "local", label: "Local Fonts" },
        { value: "google", label: "Google Fonts" }
      ]}
    />
  );
}
