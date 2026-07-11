import { createContext, useContext, useEffect, useState } from 'react';

// Three curated full-palette themes (color, background photo tint, and accent
// all change together — not just one swapped color).
export const THEMES = [
  { id: 'ledger', label: 'Ledger', swatch: '#C9A227' },
  { id: 'bistro', label: 'Bistro', swatch: '#D97706' },
  { id: 'trattoria', label: 'Trattoria', swatch: '#3E6B4E' },
];

const ThemeContext = createContext(null);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'ledger');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const cycleTheme = () => {
    const ids = THEMES.map((t) => t.id);
    const next = ids[(ids.indexOf(theme) + 1) % ids.length];
    setTheme(next);
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, cycleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
