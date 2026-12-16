export type Presentation = "2d" | "3d"

export function resolvePresentation(search: string, stored: string | null): Presentation {
  const query = new URLSearchParams(search).get("view")
  if (query === "2d" || query === "3d") return query
  if (stored === "3d") return "3d"
  return "2d"
}
