export function writeTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme
  document.documentElement.style.colorScheme = theme
  localStorage.setItem("premium-theme", theme)
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f4efe8" : "#121019")
}

export function readTheme(): "light" | "dark" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark"
}
