import { useTheme, THEMES } from '../context/ThemeContext';

// A small floating control that cycles between the three named palettes.
// Kept as one clear action (not a color-picker) since the brief asked for
// "a button to change the UI color" — one press, one predictable result.
const ThemeToggle = ({ inline = false }) => {
  const { theme, cycleTheme } = useTheme();
  const current = THEMES.find((t) => t.id === theme);

  return (
    <button
      onClick={cycleTheme}
      className="theme-toggle"
      style={inline ? { position: 'static' } : undefined}
      title="Switch color theme"
    >
      <span className="theme-toggle-swatch" style={{ background: current.swatch }} />
      {current.label}
    </button>
  );
};

export default ThemeToggle;
