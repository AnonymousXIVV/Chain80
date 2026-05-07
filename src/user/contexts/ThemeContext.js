import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'ciq-theme';
const THEMES = new Set(['dark', 'light']);

const ThemeContext = createContext(null);

const getInitialTheme = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && THEMES.has(stored)) return stored;
  } catch (_) {}

  // Optional: honor system preference if nothing stored.
  try {
    if (window?.matchMedia?.('(prefers-color-scheme: light)')?.matches) return 'light';
  } catch (_) {}

  return 'dark';
};

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(getInitialTheme);

  const setTheme = useCallback((next) => {
    setThemeState(prev => {
      const value = typeof next === 'function' ? next(prev) : next;
      return THEMES.has(value) ? value : prev;
    });
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  }, [setTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (_) {}

    // Single source of truth for CSS: html[data-theme="..."]
    try {
      document.documentElement.setAttribute('data-theme', theme);
    } catch (_) {}
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

