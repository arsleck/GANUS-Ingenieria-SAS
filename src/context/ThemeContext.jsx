import { useEffect, useState } from "react";

import ThemeContext from "./Theme";

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("theme") === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    document.body.setAttribute("data-ganus-theme", theme);
    document.documentElement.setAttribute(
      "data-ganus-theme",
      theme === "dark" ? "oscuro" : "claro"
    );
    localStorage.setItem("theme", theme);
    localStorage.setItem("ganus-tema", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((previous) => (previous === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
